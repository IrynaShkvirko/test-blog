import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import Comment from '../src/models/Comment.js'
import { createTestUser, generateToken, createTestBlog, authHeader } from './fixtures.js'

describe('Admin Dashboard & Blog Listing', () => {
  let user, token

  beforeEach(async () => {
    user = await createTestUser()
    token = generateToken(user)
  })

  it('GET /api/admin/dashboard returns counts and recent data', async () => {
    const blog1 = await createTestBlog(user, { title: 'Published' })
    await createTestBlog(user, { title: 'Draft', isPublished: false })
    await Comment.create({ blog: blog1._id, name: 'A', content: 'Comment 1' })

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set(authHeader(token))

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.dashboardData).toMatchObject({
      blogs: 2,
      comments: 1,
      drafts: 1,
      recentBlogs: expect.any(Array),
      recentComments: expect.any(Array),
    })
  })

  it('GET /api/admin/dashboard includes the blog title on recent comments', async () => {
    const blog = await createTestBlog(user, { title: 'Commented' })
    await Comment.create({ blog: blog._id, name: 'A', content: 'Hello' })

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set(authHeader(token))

    expect(res.body.dashboardData.recentComments[0].blog.title).toBe('Commented')
  })

  it.each([
    ['published', 'Published'],
    ['unpublished', 'Draft'],
  ])('GET /api/admin/dashboard?status=%s filters recent blogs, not totals', async (status, title) => {
    await createTestBlog(user, { title: 'Published' })
    await createTestBlog(user, { title: 'Draft', isPublished: false })

    const res = await request(app)
      .get('/api/admin/dashboard')
      .query({ status })
      .set(authHeader(token))

    expect(res.status).toBe(200)
    expect(res.body.dashboardData.recentBlogs.map((b) => b.title)).toEqual([title])
    expect(res.body.dashboardData).toMatchObject({ blogs: 2, drafts: 1 })
  })

  it('GET /api/admin/dashboard rejects an unknown status', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .query({ status: 'archived' })
      .set(authHeader(token))

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('GET /api/admin/blogs returns all blogs including drafts', async () => {
    await createTestBlog(user, { title: 'Published' })
    await createTestBlog(user, { title: 'Draft', isPublished: false })

    const res = await request(app)
      .get('/api/admin/blogs')
      .set(authHeader(token))

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.blogs).toHaveLength(2)
    expect(res.body.count).toBe(2)
  })

  it('GET /api/admin/dashboard requires auth (401 without token)', async () => {
    const res = await request(app).get('/api/admin/dashboard')

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })
})
