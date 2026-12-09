import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FILTERS,
  applyFilters,
  facetCounts,
  type FilterState,
} from './filters'
import type { Post } from './types'

function post(over: Partial<Post> & { id: string }): Post {
  return {
    url: `https://www.reddit.com/comments/${over.id}`,
    subreddit: 'Buddhism',
    text: 'x',
    score: 0,
    ups: 0,
    downs: 0,
    archived: '',
    wisdom: 0,
    ...over,
  }
}

const posts: Post[] = [
  post({ id: 'a', subreddit: 'Buddhism', score: 100, archived: 'TRUE' }),
  post({ id: 'b', subreddit: 'Meditation', score: -35, archived: 'FALSE' }),
  post({ id: 'c', subreddit: 'zen', score: 50, archived: '' }),
  post({ id: 'd', subreddit: 'zen', score: 200, text: '' }),
]

function f(over: Partial<FilterState>): FilterState {
  return { ...DEFAULT_FILTERS, ...over }
}

describe('applyFilters', () => {
  it('returns all posts (default score-desc order) when no filters are set', () => {
    expect(applyFilters(posts, f({}), null).map((p) => p.id)).toEqual([
      'd',
      'a',
      'c',
      'b',
    ])
  })

  it('filters by subreddit list; empty list means all', () => {
    expect(
      applyFilters(posts, f({ subreddits: ['zen'] }), null).map((p) => p.id),
    ).toEqual(['d', 'c'])
    expect(
      applyFilters(posts, f({ subreddits: [] }), null).length,
    ).toBe(4)
  })

  it('filters by minScore inclusively, negatives included', () => {
    expect(
      applyFilters(posts, f({ minScore: 0 }), null).map((p) => p.id),
    ).toEqual(['d', 'a', 'c'])
    expect(applyFilters(posts, f({ minScore: -35 }), null).length).toBe(4)
  })

  it('archived=yes keeps only TRUE', () => {
    expect(
      applyFilters(posts, f({ archived: 'yes' }), null).map((p) => p.id),
    ).toEqual(['a'])
  })

  it("archived=no keeps everything except TRUE, including empty archived", () => {
    expect(
      applyFilters(posts, f({ archived: 'no' }), null).map((p) => p.id),
    ).toEqual(['d', 'c', 'b'])
  })

  it('sorts by score descending and ascending', () => {
    expect(
      applyFilters(posts, f({ sort: 'score-desc' }), null).map((p) => p.id),
    ).toEqual(['d', 'a', 'c', 'b'])
    expect(
      applyFilters(posts, f({ sort: 'score-asc' }), null).map((p) => p.id),
    ).toEqual(['b', 'c', 'a', 'd'])
  })

  it('sorts by text length descending', () => {
    const withLen = [
      post({ id: 'short', text: 'ab' }),
      post({ id: 'long', text: 'abcdefghij' }),
      post({ id: 'mid', text: 'abcd' }),
    ]
    expect(
      applyFilters(withLen, f({ sort: 'length-desc' }), null).map((p) => p.id),
    ).toEqual(['long', 'mid', 'short'])
  })

  it('relevance sort shows ONLY matched posts, ordered by score', () => {
    const rel = new Map([
      ['b', 5],
      ['a', 9],
    ])
    expect(
      applyFilters(posts, f({ sort: 'relevance' }), rel).map((p) => p.id),
    ).toEqual(['a', 'b'])
  })

  it('relevance sort without a map falls back to all posts', () => {
    expect(
      applyFilters(posts, f({ sort: 'relevance' }), null).length,
    ).toBe(4)
  })

  it('filters by minWisdom inclusively and sorts by wisdom descending', () => {
    const withWis = [
      post({ id: 'a' }),
      post({ id: 'b' }),
      post({ id: 'c' }),
    ];
    withWis[0].wisdom = 80;
    withWis[1].wisdom = 10;
    withWis[2].wisdom = 55;
    expect(
      applyFilters(withWis, f({ sort: 'wisdom-desc' }), null).map((p) => p.id),
    ).toEqual(['a', 'c', 'b']);
    expect(
      applyFilters(withWis, f({ minWisdom: 50, sort: 'wisdom-desc' }), null).map(
        (p) => p.id,
      ),
    ).toEqual(['a', 'c']);
  });

  it('keeps empty-text posts (never crashes)', () => {
    const r = applyFilters(posts, f({ minScore: -100 }), null)
    expect(r.map((p) => p.id)).toContain('d')
  })
})

describe('facetCounts', () => {
  it('counts by exact subreddit string', () => {
    const counts = facetCounts(posts)
    expect(counts.get('Buddhism')).toBe(1)
    expect(counts.get('zen')).toBe(2)
    expect(counts.get('Meditation')).toBe(1)
  })
})