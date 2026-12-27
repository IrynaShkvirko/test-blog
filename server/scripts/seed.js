import mongoose from 'mongoose'
import 'dotenv/config'
import User from '../src/models/User.js'
import Blog from '../src/models/Blog.js'
import Comment from '../src/models/Comment.js'
import BlogView from '../src/models/BlogView.js'
import dbLogger from '../src/utils/dbLogger.js'
import { users } from '../fixtures/users.js'
import { blogs } from '../fixtures/blogs.js'
import { comments } from '../fixtures/comments.js'
import { viewConfig } from '../fixtures/views.js'

const DAY = 24 * 60 * 60 * 1000

const randomBetween = (from, to) => new Date(from + Math.random() * (to - from))

// Pick one item with probability proportional to weightFn(item)
const weightedPick = (items, weightFn) => {
  const total = items.reduce((sum, item) => sum + weightFn(item), 0)
  let r = Math.random() * total
  for (const item of items) {
    r -= weightFn(item)
    if (r < 0) return item
  }
  return items[items.length - 1]
}

// Rejection-sample view timestamps so weekdays and recent days are more likely
const generateViews = (publishedBlogs, now) => {
  const { totalViews, daysBack, uniqueVisitors, categoryMultipliers, weekdayBias, growthFactor, referrerDistribution } = viewConfig
  const referrers = Object.keys(referrerDistribution)
  const categories = [...new Set(publishedBlogs.map(b => b.category))]
  if (!categories.length) return []
  const views = []
  while (views.length < totalViews) {
    const viewedAt = randomBetween(now - daysBack * DAY, now)
    const recency = 1 - (now - viewedAt) / (daysBack * DAY)
    const growth = (1 + growthFactor * recency) / (1 + growthFactor)
    const day = viewedAt.getDay()
    const bias = day === 0 || day === 6 ? weekdayBias.weekend : weekdayBias.weekday
    if (Math.random() > growth * bias) continue
    // Pick category first so popularity follows the multipliers regardless of blogs per category;
    // reject if that category has no blog yet, so early single-category periods don't skew shares
    const category = weightedPick(categories, c => categoryMultipliers[c] ?? 0.3)
    const pool = publishedBlogs.filter(b => b.category === category && b.createdAt <= viewedAt)
    if (!pool.length) continue
    const blog = pool[Math.floor(Math.random() * pool.length)]
    views.push({
      blog: blog._id,
      viewedAt,
      referrerSource: weightedPick(referrers, r => referrerDistribution[r]),
      isAdminView: false,
      visitorKey: `visitor-${Math.floor(Math.random() * uniqueVisitors)}`
    })
  }
  return views
}

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to MongoDB')
  } catch (error) {
    console.error('❌ MongoDB connection error:', error)
    process.exit(1)
  }
}

// Seed database
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...\n')

    // Clear existing data
    await User.deleteMany({})
    await Blog.deleteMany({})
    await Comment.deleteMany({})
    await BlogView.deleteMany({})
    console.log('🗑️  Cleared existing data\n')

    // Create users
    const createdUsers = await User.create(users)
    console.log(`✅ Created ${createdUsers.length} users`)
    dbLogger.logEvent('SEED_USERS', `Created ${createdUsers.length} users`)

    // Display credentials
    console.log('\n📝 Test Credentials:')
    users.forEach(user => {
      console.log(`   ${user.role.toUpperCase()}: ${user.email} / ${user.password}`)
    })
    console.log()

    const now = Date.now()
    const { daysBack } = viewConfig

    // Create blogs with alternating authors; createdAt spread over daysBack.
    // Stride 5 (coprime with 18 blogs) interleaves categories across the timeline.
    const blogDocs = blogs.map((blog, i) => {
      const author = createdUsers[i % createdUsers.length]
      const slot = (i * 5) % blogs.length
      const createdAt = new Date(now - daysBack * DAY * (1 - slot / blogs.length) + Math.random() * DAY / 2)
      return {
        isPublished: true,
        ...blog,
        author: author._id,
        authorName: author.name,
        createdAt,
        updatedAt: createdAt
      }
    })
    // timestamps: false so our spread-out createdAt values are kept
    const createdBlogs = await Blog.insertMany(blogDocs, { timestamps: false })
    createdBlogs.forEach(blog => dbLogger.logCreate('blogs', blog))
    const publishedBlogs = createdBlogs.filter(b => b.isPublished)
    console.log(`✅ Created ${createdBlogs.length} blog posts (${publishedBlogs.length} published, ${createdBlogs.length - publishedBlogs.length} drafts)\n`)

    // Assign comments unevenly to published blogs: weight (n - k)^2 gives some posts 10+, others 0-2
    const n = publishedBlogs.length
    const weights = publishedBlogs.map((_, k) => (n - k) ** 2)
    const totalWeight = weights.reduce((a, b) => a + b, 0)
    const commentDocs = comments.map((commentData, j) => {
      let target = ((j + 0.5) / comments.length) * totalWeight
      let k = 0
      while (target > weights[k]) target -= weights[k++]
      const blog = publishedBlogs[k]
      const createdAt = randomBetween(blog.createdAt.getTime(), now)
      return { ...commentData, blog: blog._id, createdAt, updatedAt: createdAt }
    })
    const createdComments = await Comment.insertMany(commentDocs, { timestamps: false })
    createdComments.forEach(comment => dbLogger.logCreate('comments', comment))
    const approvedCount = createdComments.filter(c => c.isApproved).length
    console.log(`✅ Created ${createdComments.length} comments (${approvedCount} approved, ${createdComments.length - approvedCount} pending)\n`)

    // Create views
    const createdViews = await BlogView.insertMany(generateViews(publishedBlogs, now))
    dbLogger.logEvent('SEED_VIEWS', `Created ${createdViews.length} blog views`)
    console.log(`✅ Created ${createdViews.length} blog views\n`)

    dbLogger.logEvent('SEED_COMPLETE', 'Database seeded successfully')
    console.log('🎉 Database seeded successfully!\n')

  } catch (error) {
    console.error('❌ Seed error:', error)
    dbLogger.logError('SEED_ERROR', error)
    process.exit(1)
  }
}

// Run seed
const runSeed = async () => {
  await connectDB()
  await seedDatabase()
  await mongoose.connection.close()
  console.log('👋 Database connection closed\n')
  process.exit(0)
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runSeed()
}

export default runSeed
