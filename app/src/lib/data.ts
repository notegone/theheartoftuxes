import type { Post } from './types'

export async function loadPosts(): Promise<Post[]> {
  const res = await fetch('./data/posts.json')
  if (!res.ok) {
    throw new Error(`Failed to load posts: ${res.status}`)
  }
  return (await res.json()) as Post[]
}