import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Blog from '../models/Blog.js'
import Comment from '../models/Comment.js'
import BlogView, { REFERRER_SOURCES } from '../models/BlogView.js'
import { asyncHandler } from '../helpers/asyncHandler.js'
import { sendData, sendError } from '../helpers/response.js'
import {
  CATEGORIES, BUCKET_FORMATS, getDateRange, getPreviousPeriod,
  buildBlogFilter, buildViewFilter, getBucketSize, calculateTrend
} from '../helpers/analyticsAggregations.js'

const DAY = 24 * 60 * 60 * 1000
const round2 = (n) => Math.round(n * 100) / 100
const toDay = (d) => d.toISOString().slice(0, 10)

// Middleware: validates period/from/to/category and sets req.filters = { from, to, category }
export const parseFilters = (req, res, next) => {
  const { period, from, to, category = 'All' } = req.query
  if ([period, from, to, category].some((v) => v !== undefined && typeof v !== 'string')) {
    return sendError(res, 'Invalid query parameters')
  }
  const range = getDateRange(period, from, to)
  if (!range) return sendError(res, 'Invalid period or date range')
  if (category !== 'All' && !CATEGORIES.includes(category)) return sendError(res, 'Invalid category')
  req.filters = { ...range, category }
  next()
}

// IDs of published blogs in the category (date range applies to views/comments, not to the post)
const scopeBlogIds = (category) => Blog.find(buildBlogFilter({ category })).distinct('_id')

const commentFilter = ({ from, to }, blogIds) => ({ blog: { $in: blogIds }, createdAt: { $gte: from, $lte: to } })

// Map of blogId -> { n, approved } (approved is only meaningful for comments)
const countByBlog = async (Model, match) => {
  const rows = await Model.aggregate([
    { $match: match },
    { $group: { _id: '$blog', n: { $sum: 1 }, approved: { $sum: { $cond: ['$isApproved', 1, 0] } } } }
  ])
  return new Map(rows.map((r) => [String(r._id), r]))
}

// shortcut: loads every in-scope post into memory; switch to $lookup pipelines if posts reach the thousands
const postStats = async (f, blogFilter, extraViewMatch = {}) => {
  const blogs = await Blog.find(blogFilter).select('title category createdAt isPublished').lean()
  const ids = blogs.map((b) => b._id)
  const [views, comments] = await Promise.all([
    countByBlog(BlogView, { ...buildViewFilter(f, ids), ...extraViewMatch }),
    countByBlog(Comment, commentFilter(f, ids))
  ])
  return blogs.map((b) => {
    const c = comments.get(String(b._id))
    return {
      id: b._id,
      title: b.title,
      category: b.category,
      publishDate: toDay(b.createdAt),
      status: b.isPublished ? 'published' : 'draft',
      views: views.get(String(b._id))?.n ?? 0,
      comments: c?.n ?? 0,
      commentsTotal: c?.n ?? 0,
      commentsApproved: c?.approved ?? 0
    }
  })
}

const viewsPerCategory = (f, ids) => BlogView.aggregate([
  { $match: buildViewFilter(f, ids) },
  { $lookup: { from: 'blogs', localField: 'blog', foreignField: '_id', as: 'b' } },
  { $group: { _id: { $first: '$b.category' }, views: { $sum: 1 }, posts: { $addToSet: '$blog' } } },
  { $sort: { views: -1, _id: 1 } },
  { $project: { _id: 0, category: '$_id', views: 1, posts: { $size: '$posts' } } }
])

// Public: POST /api/blog/:blogId/view
export const recordView = asyncHandler(async (req, res) => {
  const { blogId } = req.params
  const { visitorKey, referrerSource = 'direct' } = req.body ?? {}
  if (!mongoose.isValidObjectId(blogId)) return sendError(res, 'Invalid blogId')
  if (typeof visitorKey !== 'string' || !visitorKey.trim() || visitorKey.length > 200) {
    return sendError(res, 'visitorKey is required')
  }
  if (!REFERRER_SOURCES.includes(referrerSource)) return sendError(res, 'Invalid referrerSource')

  const blog = await Blog.exists({ _id: blogId, isPublished: true })
  if (!blog) return sendError(res, 'Blog not found', 404)

  let isAdminView = false
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  if (token) {
    try {
      isAdminView = ['admin', 'author'].includes(jwt.verify(token, process.env.JWT_SECRET).role)
    } catch {
      // Bad token on a public endpoint: treat as anonymous
    }
  }

  const duplicate = await BlogView.exists({ blog: blogId, visitorKey, viewedAt: { $gte: new Date(Date.now() - DAY) } })
  if (duplicate) return sendData(res, { recorded: false })

  await BlogView.create({ blog: blogId, visitorKey, referrerSource, isAdminView })
  sendData(res, { recorded: true })
})

export const getKpis = asyncHandler(async (req, res) => {
  const f = req.filters
  const ids = await scopeBlogIds(f.category)

  const statsFor = async (range) => {
    const blogFilter = buildBlogFilter({ ...range, category: f.category })
    const [views, published, drafts, comments, approved] = await Promise.all([
      BlogView.countDocuments(buildViewFilter(range, ids)),
      Blog.countDocuments(blogFilter),
      Blog.countDocuments({ ...blogFilter, isPublished: false }),
      Comment.countDocuments(commentFilter(range, ids)),
      Comment.countDocuments({ ...commentFilter(range, ids), isApproved: true })
    ])
    return {
      views, published, drafts, comments, approved,
      blogs: published + drafts,
      // Average comments per published post in scope
      engagement: ids.length ? round2(comments / ids.length) : 0,
      approvalRate: comments ? round2((approved / comments) * 100) : 0
    }
  }

  const [cur, prev, [top]] = await Promise.all([
    statsFor(f),
    statsFor(getPreviousPeriod(f.from, f.to)),
    viewsPerCategory(f, ids)
  ])

  sendData(res, {
    kpis: {
      totalViews: { value: cur.views, trend: calculateTrend(cur.views, prev.views) },
      totalBlogs: { value: cur.blogs, published: cur.published, drafts: cur.drafts, trend: calculateTrend(cur.blogs, prev.blogs) },
      totalComments: { value: cur.comments, approved: cur.approved, pending: cur.comments - cur.approved, trend: calculateTrend(cur.comments, prev.comments) },
      avgEngagement: { value: cur.engagement, trend: calculateTrend(cur.engagement, prev.engagement) },
      approvalRate: { value: cur.approvalRate, trend: calculateTrend(cur.approvalRate, prev.approvalRate) },
      mostActiveCategory: { value: top?.category ?? null, views: top?.views ?? 0, count: top?.posts ?? 0 }
    }
  })
})

export const getViewsOverTime = asyncHandler(async (req, res) => {
  const f = req.filters
  const bucket = getBucketSize(f.from, f.to)
  const data = await BlogView.aggregate([
    { $match: buildViewFilter(f, await scopeBlogIds(f.category)) },
    { $group: { _id: { $dateToString: { format: BUCKET_FORMATS[bucket], date: '$viewedAt' } }, views: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', views: 1 } }
  ])
  sendData(res, { bucket, data })
})

export const getPublications = asyncHandler(async (req, res) => {
  const rows = await Blog.aggregate([
    { $match: buildBlogFilter(req.filters) },
    { $group: { _id: { date: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, category: '$category' }, count: { $sum: 1 } } },
    { $sort: { '_id.date': 1 } }
  ])
  const byMonth = new Map()
  for (const { _id, count } of rows) {
    if (!byMonth.has(_id.date)) byMonth.set(_id.date, { date: _id.date, ...Object.fromEntries(CATEGORIES.map((c) => [c, 0])) })
    byMonth.get(_id.date)[_id.category] = count
  }
  sendData(res, { categories: CATEGORIES, data: [...byMonth.values()] })
})

export const getCategoryDistribution = asyncHandler(async (req, res) => {
  const data = await Blog.aggregate([
    { $match: buildBlogFilter(req.filters) },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, category: '$_id', count: 1 } }
  ])
  sendData(res, { data })
})

export const getCommentActivity = asyncHandler(async (req, res) => {
  const f = req.filters
  const data = await Comment.aggregate([
    { $match: commentFilter(f, await scopeBlogIds(f.category)) },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        approved: { $sum: { $cond: ['$isApproved', 1, 0] } },
        pending: { $sum: { $cond: ['$isApproved', 0, 1] } }
      }
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', approved: 1, pending: 1 } }
  ])
  sendData(res, { data })
})

export const getViewsByCategory = asyncHandler(async (req, res) => {
  const f = req.filters
  const rows = await viewsPerCategory(f, await scopeBlogIds(f.category))
  sendData(res, { data: rows.map(({ category, views }) => ({ category, views })) })
})

export const getTopViewed = asyncHandler(async (req, res) => {
  const f = req.filters
  const posts = await postStats(f, buildBlogFilter({ category: f.category }))
  const data = posts.filter((p) => p.views > 0).sort((a, b) => b.views - a.views).slice(0, 5)
  sendData(res, { data })
})

export const getTopCommented = asyncHandler(async (req, res) => {
  const f = req.filters
  const posts = await postStats(f, buildBlogFilter({ category: f.category }))
  const data = posts.filter((p) => p.commentsTotal > 0).sort((a, b) => b.commentsTotal - a.commentsTotal).slice(0, 5)
  sendData(res, { data })
})

export const getLastComments = asyncHandler(async (req, res) => {
  const f = req.filters
  const comments = await Comment.find(commentFilter(f, await scopeBlogIds(f.category)))
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('blog', 'title')
    .lean()
  const data = comments.map((c) => ({
    id: c._id,
    author: c.name,
    content: c.content,
    blogId: c.blog?._id,
    blogTitle: c.blog?.title,
    createdAt: c.createdAt,
    isApproved: c.isApproved
  }))
  sendData(res, { data })
})

// Quote every field; prefix formula-like values so spreadsheets don't execute them
const csvCell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`

export const exportCsv = asyncHandler(async (req, res) => {
  // Drafts are included here (Status column), unlike the other endpoints
  const { isPublished, ...blogFilter } = buildBlogFilter(req.filters)
  const posts = await postStats(req.filters, blogFilter)
  const lines = [
    ['Title', 'Category', 'Publish Date', 'Views', 'Comment Count', 'Status'],
    ...posts.map((p) => [p.title, p.category, p.publishDate, p.views, p.commentsTotal, p.status])
  ].map((row) => row.map(csvCell).join(','))
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="analytics-${toDay(new Date())}.csv"`)
  res.send(lines.join('\n'))
})

// Posts with views inside one views-over-time bucket. `date` uses the same key format as that endpoint.
export const getDrillDown = asyncHandler(async (req, res) => {
  const f = req.filters
  const { date } = req.query
  if (typeof date !== 'string' || !/^\d{4}-(\d{2}(-\d{2})?|W\d{2})$/.test(date)) return sendError(res, 'Invalid date')
  const bucket = getBucketSize(f.from, f.to)
  const inBucket = { $expr: { $eq: [{ $dateToString: { format: BUCKET_FORMATS[bucket], date: '$viewedAt' } }, date] } }
  const posts = await postStats(f, buildBlogFilter({ category: f.category }), inBucket)
  const data = posts.filter((p) => p.views > 0).sort((a, b) => b.views - a.views)
  sendData(res, { date, bucket, data })
})
