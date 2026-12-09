import { describe, expect, it } from 'vitest'
import { buildIndex, searchPosts } from './search'
import type { Post } from './types'

const posts: Post[] = [
  {
    id: 't1_a',
    url: 'https://www.reddit.com/comments/t1_a',
    subreddit: 'Buddhism',
    text: 'The bodhisattva vow is taken moment by moment, not once and for all.',
    score: 42,
    ups: 43,
    downs: 1,
    archived: 'TRUE',
    wisdom: 55,
  },
  {
    id: 't1_b',
    url: 'https://www.reddit.com/comments/t1_b',
    subreddit: 'Meditation',
    text: 'Just sit. Let the breath be as it is. Thoughts come and go.',
    score: 10,
    ups: 10,
    downs: 0,
    archived: '',
    wisdom: 20,
  },
]

describe('searchPosts', () => {
  it('finds a post by a word in its text', () => {
    const index = buildIndex(posts)
    const results = searchPosts(index, 'bodhisattva')
    expect(results.map((r) => r.id)).toEqual(['t1_a'])
  })

  it('returns empty array for empty query', () => {
    const index = buildIndex(posts)
    expect(searchPosts(index, '')).toEqual([])
  })

  it('returns empty array for whitespace-only query', () => {
    const index = buildIndex(posts)
    expect(searchPosts(index, '   ')).toEqual([])
  })

  it('matches fuzzily on a typo', () => {
    const index = buildIndex(posts)
    const results = searchPosts(index, 'bodhisatva')
    expect(results.map((r) => r.id)).toContain('t1_a')
  })

  it('can search the subreddit field', () => {
    const index = buildIndex(posts)
    const results = searchPosts(index, 'taoism nonexistent')
    expect(results.length).toBeGreaterThanOrEqual(0)
    const t = searchPosts(index, 'Meditation')
    expect(t.map((r) => r.id)).toContain('t1_b')
  })

  it('handles posts with empty text without crashing', () => {
    const withEmpty: Post[] = [
      ...posts,
      { ...posts[0], id: 't1_c', text: '' },
    ]
    const index = buildIndex(withEmpty)
    expect(() => searchPosts(index, 'bodhisattva')).not.toThrow()
  })
})