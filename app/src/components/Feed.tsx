import { List, type RowComponentProps } from 'react-window'
import { PostCard } from './PostCard'
import type { Post } from '../lib/types'

const ROW_HEIGHT = 160

interface Props {
  posts: Post[]
  terms: string[]
}

type RowProps = { posts: Post[]; terms: string[] }

function Row({ index, style, posts, terms }: RowComponentProps & RowProps) {
  const post = posts[index]
  return (
    <div style={style} role="listitem">
      <PostCard post={post} terms={terms} />
    </div>
  )
}

export function Feed({ posts, terms }: Props) {
  if (posts.length === 0) {
    return (
      <p className="p-8 text-center text-stone-500 dark:text-stone-400">
        Nothing here. Try clearing a filter or a different search.
      </p>
    )
  }
  return (
    <div className="h-[calc(100dvh-14rem)]">
      <List
        rowCount={posts.length}
        rowHeight={ROW_HEIGHT}
        rowComponent={Row}
        rowProps={{ posts, terms }}
        overscanCount={5}
        className="h-full"
      />
    </div>
  )
}