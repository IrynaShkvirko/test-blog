import { describe, it, expect, beforeEach } from 'vitest'
import express from 'express'
import request from 'supertest'
import BlogView from '../src/models/BlogView.js'
import Comment from '../src/models/Comment.js'
import analyticsRouter from '../src/routes/analyticsRoutes.js'
import { recordView } from '../src/controllers/analyticsController.js'
import { getDateRange, calculateTrend, getBucketSize, getPreviousPeriod } from '../src/helpers/analyticsAggregations.js'
import { createTestUser, generateToken, createTestBlog, authHeader } from './fixtures.js'

// app.js isn't wired yet, so mount the pieces on a local app
const app = express()
app.use(express.json())
app.post('/api/blog/:blogId/view', recordView)
app.use('/api/admin/analytics', analyticsRouter)

const DAY = 24 * 60 * 60 * 1000

describe('analytics helpers', () => {
  const now = new Date('2026-03-01T00:00:00Z')

  it('getDateRange handles periods, custom ranges and bad input', () => {
    expect(getDateRange('7d', undefined, undefined, now)).toEqual({ from: new Date(now - 7 * DAY), to: now })
    expect(getDateRange('365', undefined, undefined, now).from).toEqual(new Date(now - 365 * DAY))
    expect(getDateRange('all', undefined, undefined, now).from).toEqual(new Date(0))
    expect(getDateRange(undefined, '2026-02-01', '2026-02-11')).toEqual({
      from: new Date('2026-02-01T00:00:00Z'),
      to: new Date('2026-02-11T23:59:59.999Z')
    })
    expect(getDateRange('5d')).toBeNull()
    expect(getDateRange(undefined, '2026-02-01')).toBeNull()
    expect(getDateRange(undefined, 'nope', '2026-02-01')).toBeNull()
    expect(getDateRange(undefined, '2026-03-01', '2026-02-01')).toBeNull()
  })

  it('getPreviousPeriod returns an equal-length window before from', () => {
    const from = new Date('2026-02-01'), to = new Date('2026-02-11')
    const prev = getPreviousPeriod(from, to)
    expect(prev.to - prev.from).toBe(to - from)
    expect(prev.to < from).toBe(true)
  })

  it('calculateTrend', () => {
    expect(calculateTrend(10, 0)).toEqual({ direction: 'up', percentChange: 100 })
    expect(calculateTrend(0, 0)).toEqual({ direction: 'unchanged', percentChange: 0 })
    expect(calculateTrend(15, 10)).toEqual({ direction: 'up', percentChange: 50 })
    expect(calculateTrend(5, 10)).toEqual({ direction: 'down', percentChange: 50 })
    expect(calculateTrend(10, 10)).toEqual({ direction: 'unchanged', percentChange: 0 })
  })

  it('getBucketSize', () => {
    expect(getBucketSize(new Date(now - 31 * DAY), now)).toBe('day')
    expect(getBucketSize(new Date(now - 90 * DAY), now)).toBe('week')
    expect(getBucketSize(new Date(now - 91 * DAY), now)).toBe('month')
  })
})

describe('POST /api/blog/:blogId/view', () => {
  let user, blog

  beforeEach(async () => {
    user = await createTestUser()
    blog = await createTestBlog(user)
  })

  it('dedups the same visitor within 24h', async () => {
    const send = () => request(app).post(`/api/blog/${blog._id}/view`).send({ visitorKey: 'v1', referrerSource: 'search' })

    expect((await send()).body).toMatchObject({ success: true, recorded: true })
    expect((await send()).body).toMatchObject({ success: true, recorded: false })
    expect(await BlogView.countDocuments()).toBe(1)

    // Once the earlier view is older than 24h a new one counts
    await BlogView.updateMany({}, { viewedAt: new Date(Date.now() - 25 * 60 * 60 * 1000) })
    expect((await send()).body.recorded).toBe(true)
    expect(await BlogView.countDocuments()).toBe(2)
  })

  it('flags admin views and validates input', async () => {
    await request(app).post(`/api/blog/${blog._id}/view`).set(authHeader(generateToken(user))).send({ visitorKey: 'a1' })
    expect((await BlogView.findOne({ visitorKey: 'a1' })).isAdminView).toBe(true)

    expect((await request(app).post(`/api/blog/${blog._id}/view`).send({})).status).toBe(400)
    expect((await request(app).post('/api/blog/bad-id/view').send({ visitorKey: 'v' })).status).toBe(400)
    const draft = await createTestBlog(user, { isPublished: false })
    expect((await request(app).post(`/api/blog/${draft._id}/view`).send({ visitorKey: 'v' })).status).toBe(404)
  })
})

describe('GET /api/admin/analytics/kpis', () => {
  let user, token

  beforeEach(async () => {
    user = await createTestUser()
    token = generateToken(user)
  })

  it('requires auth', async () => {
    expect((await request(app).get('/api/admin/analytics/kpis')).status).toBe(401)
  })

  it('rejects bad filters with 400', async () => {
    const res = await request(app).get('/api/admin/analytics/kpis?period=5d').set(authHeader(token))
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns KPIs from published blogs, excluding admin views', async () => {
    const blog = await createTestBlog(user)
    await createTestBlog(user, { title: 'Draft', isPublished: false })
    await BlogView.create([
      { blog: blog._id, visitorKey: 'v1' },
      { blog: blog._id, visitorKey: 'v2' },
      { blog: blog._id, visitorKey: 'admin', isAdminView: true }
    ])
    await Comment.create([
      { blog: blog._id, name: 'A', content: 'x', isApproved: true },
      { blog: blog._id, name: 'B', content: 'y' }
    ])

    const res = await request(app).get('/api/admin/analytics/kpis?period=30d&category=All').set(authHeader(token))

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.kpis).toMatchObject({
      totalViews: { value: 2, trend: { direction: 'up', percentChange: 100 } },
      totalBlogs: { value: 2, published: 1, drafts: 1 },
      totalComments: { value: 2, approved: 1, pending: 1 },
      avgEngagement: { value: 2 },
      approvalRate: { value: 50 },
      mostActiveCategory: { value: 'Technology', views: 2, count: 1 }
    })
  })

  it('every analytics GET responds for each bucket size', async () => {
    const blog = await createTestBlog(user)
    await BlogView.create({ blog: blog._id, visitorKey: 'v1' })
    await Comment.create({ blog: blog._id, name: 'A', content: '=cmd', isApproved: true })
    const paths = ['kpis', 'views-over-time', 'publications', 'category-distribution', 'comment-activity',
      'views-by-category', 'top-viewed', 'top-commented', 'last-comments', 'export']
    for (const period of ['7d', '90d', 'all']) {
      for (const p of paths) {
        const res = await request(app).get(`/api/admin/analytics/${p}?period=${period}&category=Technology`).set(authHeader(token))
        expect(res.status, `${p} ${period}`).toBe(200)
      }
    }
    const day = new Date().toISOString().slice(0, 10)
    const drill = await request(app).get(`/api/admin/analytics/drill-down?period=7d&date=${day}`).set(authHeader(token))
    expect(drill.body.data).toMatchObject([{ title: 'Test Blog Post', views: 1 }])
    const csv = await request(app).get('/api/admin/analytics/export?period=7d').set(authHeader(token))
    expect(csv.headers['content-type']).toMatch(/text\/csv/)
    expect(csv.text.split('\n')).toHaveLength(2)
  })
})
