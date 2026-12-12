import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { assets } from '../../../assets/assets'
import { Navbar, Footer } from '../../../components/layout'
import { BlogHeader, BlogContent, SocialShare } from '../../../components/blog'
import { CommentList, CommentForm } from '../../../components/comment'
import { Loader } from '../../../components/ui'
import { useBlog, useComments } from '../../../hooks'
import { analyticsApi } from '../../../api/analyticsApi'

const getVisitorKey = () => {
  let key = localStorage.getItem('visitorKey')
  if (!key) {
    key = crypto.randomUUID()
    localStorage.setItem('visitorKey', key)
  }
  return key
}

const getReferrerSource = () => {
  if (!document.referrer) return 'direct'
  const host = new URL(document.referrer).hostname
  if (host === window.location.hostname) return 'direct'
  if (/google|bing|duckduckgo|yahoo|yandex/.test(host)) return 'search'
  if (/facebook|twitter|t\.co|x\.com|linkedin|reddit|instagram/.test(host)) return 'social'
  return 'other'
}

function BlogDetail() {
  const { id } = useParams()
  const { blog, loading: blogLoading } = useBlog(id)
  const { comments, addComment } = useComments(id)

  // Fire-and-forget: the server dedups per visitor per 24h and flags admin views
  useEffect(() => {
    analyticsApi
      .recordView(id, { visitorKey: getVisitorKey(), referrerSource: getReferrerSource() })
      .catch(() => {})
  }, [id])

  const handleAddComment = async (commentData) => {
    return await addComment({
      blog: id,
      name: commentData.name,
      content: commentData.content
    })
  }

  if (blogLoading || !blog) {
    return <Loader />
  }

  return (
    <div className='relative'>
      <img 
        src={assets.gradientBackground} 
        alt='' 
        className='absolute -top-50 -z-1 opacity-50'
      />
      
      <Navbar />
      
      <BlogHeader blog={blog} />
      
      <BlogContent image={blog.image} content={blog.description} />
      
      <CommentList comments={comments} />
      
      <CommentForm onSubmit={handleAddComment} />
      
      <SocialShare />
      
      <Footer />
    </div>
  )
}

export default BlogDetail
