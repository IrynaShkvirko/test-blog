// Comment fixtures
const baseComments = [
  {
    name: 'Emma L.',
    content: 'AI Tools That Can Instantly Boost Your Productivity in 2025',
    isApproved: true
  },
  {
    name: 'Daniel M.',
    content: 'Is AI Replacing Jobs or Creating New Ones? A Realistic Look',
    isApproved: true
  },
  {
    name: 'Sofia R.',
    content: 'Must-Have Gadgets in 2025 for a Smarter Lifestyle',
    isApproved: true
  },
  {
    name: 'Lucas T.',
    content: 'AI Tools That Can Instantly Boost Your Productivity in 2025',
    isApproved: true
  },
  {
    name: 'Maya K.',
    content: 'Is AI Replacing Jobs or Creating New Ones? A Realistic Look',
    isApproved: true
  },
  {
    name: 'Lucas T.',
    content: 'Must-Have Gadgets in 2025 for a Smarter Lifestyle',
    isApproved: false
  },
  {
    name: 'Oliver P.',
    content: 'This article opened my eyes to new possibilities. Thank you for sharing!',
    isApproved: true
  },
  {
    name: 'Ava C.',
    content: 'Excellent breakdown of complex topics. Really helpful for beginners.',
    isApproved: false
  },
  {
    name: 'Noah B.',
    content: 'I implemented these strategies and already seeing results. Highly recommend!',
    isApproved: true
  },
  {
    name: 'Isabella H.',
    content: 'Could you elaborate more on the third point? Very curious about that aspect.',
    isApproved: false
  }
]

const names = [
  'Liam W.', 'Chloe D.', 'Ethan S.', 'Mia G.', 'Arjun P.', 'Hannah K.', 'Mateo R.', 'Yuki T.',
  'Grace O.', 'Omar F.', 'Zoe V.', 'Jakub N.', 'Priya S.', 'Leo M.', 'Amara E.', 'Felix H.',
  'Nina J.', 'Samuel A.', 'Elena C.', 'Kenji I.', 'Fatima Z.', 'Ryan B.', 'Olga P.', 'Diego L.', 'Aisha N.'
]

const contents = [
  'Great read! Bookmarking this for later.',
  'Clear and practical, thanks for writing this up.',
  'I tried this approach last month and it worked really well.',
  'Would love a follow-up post that goes deeper on this.',
  'This is exactly what I needed today.',
  'Not sure I agree with every point, but it made me think.',
  'Shared this with my team, very useful.',
  'The examples made it much easier to understand.',
  'Do you have any recommended resources to learn more?',
  'I have been struggling with this for weeks, this helped a lot.',
  'Short and to the point. Love it.',
  'Can you share how this works for small teams?',
  'One of the best explanations I have seen on this topic.',
  'Interesting perspective, especially the last section.',
  'I wish I had read this a year ago.',
  'Solid advice for beginners and experienced folks alike.',
  'The step-by-step format is really helpful.',
  'Any thoughts on how this changes in 2026?',
  'Thanks! The conclusion sums it up perfectly.',
  'I printed this and put it on my desk.',
  'Some of these tips are new to me, will try them this week.',
  'Well researched and easy to follow.',
  'Could you add a checklist version of this?',
  'This deserves more attention.',
  'Helpful, though I think the second point needs more detail.',
  'My experience was a bit different, but great article overall.',
  'Really appreciate the honest tone here.',
  'Following for more posts like this.',
  'The comparison section was super useful.',
  'This changed how I think about the problem.'
]

// 90 generated comments; every 5th is pending to keep ~80% approved overall
const generatedComments = Array.from({ length: 90 }, (_, i) => ({
  name: names[(i * 7) % names.length],
  content: contents[i % contents.length],
  isApproved: i % 5 !== 4
}))

export const comments = [...baseComments, ...generatedComments]
