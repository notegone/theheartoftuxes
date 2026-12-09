import type { Post } from './types'

export type ArchivedFilter = 'any' | 'yes' | 'no'
export type SortMode =
  | 'score-desc'
  | 'score-asc'
  | 'relevance'
  | 'length-desc'
  | 'wisdom-desc'

export interface FilterState {
  query: string
  subreddits: string[]
  minScore: number | null
  minWisdom: number | null
  archived: ArchivedFilter
  sort: SortMode
}

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  subreddits: [],
  minScore: null,
  minWisdom: null,
  archived: 'any',
  sort: 'score-desc',
}

export function applyFilters(
  posts: Post[],
  filters: FilterState,
  relevance: Map<string, number> | null,
): Post[] {
  let result = posts

  if (filters.subreddits.length > 0) {
    const allowed = new Set(filters.subreddits)
    result = result.filter((p) => allowed.has(p.subreddit))
  }

  if (filters.minScore !== null) {
    const min = filters.minScore
    result = result.filter((p) => p.score >= min)
  }

  if (filters.minWisdom !== null) {
    const min = filters.minWisdom
    result = result.filter((p) => (p.wisdom ?? 0) >= min)
  }

  if (filters.archived === 'yes') {
    result = result.filter((p) => p.archived === 'TRUE')
  } else if (filters.archived === 'no') {
    result = result.filter((p) => p.archived !== 'TRUE')
  }

  const sorted = [...result]
  switch (filters.sort) {
    case 'score-desc':
      sorted.sort((a, b) => b.score - a.score)
      break
    case 'score-asc':
      sorted.sort((a, b) => a.score - b.score)
      break
    case 'length-desc':
      sorted.sort((a, b) => b.text.length - a.text.length)
      break
    case 'wisdom-desc':
      sorted.sort((a, b) => (b.wisdom ?? 0) - (a.wisdom ?? 0))
      break
    case 'relevance': {
      if (relevance) {
        // A relevance map means an active search: show only matched posts.
        result = result.filter((p) => relevance.has(p.id))
        sorted.length = 0
        sorted.push(...result)
        sorted.sort((a, b) => {
          const ra = relevance.get(a.id) ?? 0
          const rb = relevance.get(b.id) ?? 0
          return rb - ra
        })
      }
      break
    }
  }
  return sorted
}

export function facetCounts(posts: Post[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const p of posts) {
    counts.set(p.subreddit, (counts.get(p.subreddit) ?? 0) + 1)
  }
  return counts
}