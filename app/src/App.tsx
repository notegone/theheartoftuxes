import { useEffect, useState } from 'react'
import { loadPosts } from './lib/data'
import { buildIndex, searchPosts } from './lib/search'
import type { Post } from './lib/types'

function App() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPosts()
      .then(setPosts)
      .catch((e: Error) => setError(e.message))
  }, [])

  if (error) return <p className="p-8 text-red-600">Error: {error}</p>
  if (!posts) return <p className="p-8">Loading…</p>

  const index = buildIndex(posts)
  const sample = searchPosts(index, 'letting go')

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">TheHeartOfTuxes browser</h1>
      <p>{posts.length.toLocaleString()} comments loaded.</p>
      <p>
        Search smoke test — “letting go”: {sample.length} results, first:{' '}
        {sample[0]?.id ?? 'none'}
      </p>
    </main>
  )
}

export default App