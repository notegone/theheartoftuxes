import MiniSearch from 'minisearch'
import type { Post } from './types'

export function buildIndex(posts: Post[]): MiniSearch<Post> {
  const index = new MiniSearch<Post>({
    fields: ['text', 'subreddit'],
    storeFields: [],
    extractField: (document, fieldName) => {
      const value = (document as unknown as Record<string, unknown>)[
        fieldName as string
      ]
      return typeof value === 'string' ? value : ''
    },
  })
  index.addAll(posts)
  return index
}

export function searchPosts(
  index: MiniSearch<Post>,
  query: string,
): { id: string; score: number }[] {
  if (!query || !query.trim()) return []
  return index
    .search(query, { fuzzy: 0.2, prefix: true })
    .map((r) => ({ id: r.id, score: r.score }))
}