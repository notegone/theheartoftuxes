import { List, useDynamicRowHeight, type RowComponentProps } from 'react-window'
import { PostCard } from './PostCard'
import type { Post } from '../lib/types'

interface Props {
  posts: Post[]
  terms: string[]
}

type RowProps = { posts: Post[]; terms: string[] }

// Rough content-height estimate so the initial scroll position is close:
// ~90 chars per line at 15px Newsreader in a ~700px column, ~25px per line,
// plus header, padding, and button chrome.
function estimateHeight(post: Post): number {
  const shown = Math.min(post.text.length, 1400) || 1
  const lines = Math.ceil(shown / 90)
  return 70 + lines * 25
}

function Row({ index, style, ariaAttributes, posts, terms }: RowComponentProps & RowProps) {
  const post = posts[index]
  return (
    <div style={style} {...ariaAttributes}>
      <PostCard post={post} terms={terms} />
    </div>
  )
}

export function Feed({ posts, terms }: Props) {
  const rowHeights = useDynamicRowHeight({
    defaultRowHeight: 180,
    initialRowHeights: posts.map(estimateHeight),
    key: `${posts.length}:${posts[0]?.id ?? ''}`,
  })

  if (posts.length === 0) {
    return (
      <p className="p-8 text-center text-stone-500 dark:text-stone-400">
        Nothing here. Try clearing a filter or a different search.
      </p>
    )
  }

  return (
    <List
      rowCount={posts.length}
      rowHeight={rowHeights}
      rowComponent={Row}
      rowProps={{ posts, terms }}
      rowKey={(index) => posts[index].id}
      overscanCount={5}
      defaultHeight={600}
      className="h-[calc(100dvh-14rem)]"
    />
  )
}