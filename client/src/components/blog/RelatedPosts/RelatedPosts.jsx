import React from 'react'
import BlogCard from '../BlogCard'
import { useAppContext } from '../../../context/AppContext'

const MAX_POSTS = 3

function RelatedPosts({ blog }) {
  const { blogs } = useAppContext()

  const related = blogs
    .filter((post) => post._id !== blog._id && post.category === blog.category && post.isPublished !== false)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, MAX_POSTS)

  if (related.length === 0) {
    return null
  }

  return (
    <section aria-labelledby='related-posts-heading' className='max-w-5xl mx-auto px-5 my-16'>
      <h2 id='related-posts-heading' className='text-2xl font-semibold text-gray-700 mb-6'>
        Related posts
      </h2>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8'>
        {related.map((post) => (
          <BlogCard key={post._id} blog={post} />
        ))}
      </div>
    </section>
  )
}

export default RelatedPosts
