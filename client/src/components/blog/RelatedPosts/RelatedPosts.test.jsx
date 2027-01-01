import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RelatedPosts from './RelatedPosts'

const mockUseAppContext = vi.fn()

vi.mock('../../../context/AppContext', () => ({
  useAppContext: () => mockUseAppContext(),
}))

const post = (id, day, extra = {}) => ({
  _id: id,
  title: `Post ${id}`,
  category: 'Technology',
  description: '<p>Text</p>',
  image: '/image.jpg',
  createdAt: `2026-03-${day}T00:00:00Z`,
  isPublished: true,
  ...extra,
})

const current = post('current', '20')

const renderWith = (blogs) => {
  mockUseAppContext.mockReturnValue({ blogs })
  return render(
    <MemoryRouter>
      <RelatedPosts blog={current} />
    </MemoryRouter>
  )
}

const titles = () => screen.getAllByRole('heading', { level: 5 }).map((h) => h.textContent)

describe('RelatedPosts', () => {
  it('shows the 3 newest published posts from the same category, without the current one', () => {
    renderWith([
      current,
      post('a', '01'),
      post('b', '04'),
      post('c', '02'),
      post('d', '03'),
      post('draft', '19', { isPublished: false }),
      post('other', '18', { category: 'Finance' }),
    ])

    expect(titles()).toEqual(['Post b', 'Post d', 'Post c'])
  })

  it('shows only the matches when there are fewer than 3', () => {
    renderWith([current, post('a', '01')])

    expect(titles()).toEqual(['Post a'])
  })

  it('renders nothing when there are no matches', () => {
    const { container } = renderWith([current])

    expect(container).toBeEmptyDOMElement()
  })
})
