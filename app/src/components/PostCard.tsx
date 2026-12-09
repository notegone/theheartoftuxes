import { useMemo, useState } from 'react'
import { renderCommentHtml } from '../lib/markdown'
import type { Post } from '../lib/types'

// Most comments are shorter than this; only the longest few need "Read more".
const PREVIEW_CHARS = 1400

interface Props {
  post: Post
  terms: string[]
}

export function PostCard({ post, terms }: Props) {
  const [expanded, setExpanded] = useState(false)
  const isLong = post.text.length > PREVIEW_CHARS

  // Cut long previews at a word boundary so markdown tokens stay intact.
  const shown = useMemo(() => {
    if (!isLong || expanded) return post.text
    const cut = post.text.slice(0, PREVIEW_CHARS)
    const lastBreak = cut.lastIndexOf('\n\n')
    const lastSpace = cut.lastIndexOf(' ')
    const boundary = Math.max(lastBreak, lastSpace)
    return (boundary > PREVIEW_CHARS / 2 ? cut.slice(0, boundary) : cut) + '…'
  }, [post.text, isLong, expanded])

  const html = useMemo(() => renderCommentHtml(shown, terms), [shown, terms])

  return (
    <article className="flex flex-col gap-2 border-b border-stone-200/80 px-1 py-4 dark:border-stone-800/80">
      <header className="flex items-center gap-2.5 text-xs">
        <span className="rounded-full bg-accent-50 px-2.5 py-0.5 font-medium text-accent-700 dark:bg-accent-800/40 dark:text-accent-100">
          r/{post.subreddit || 'unknown'}
        </span>
        <span
          className="tabular-nums text-stone-400 dark:text-stone-500"
          title={`${post.ups} ups / ${post.downs} downs`}
        >
          {post.score} pts
        </span>
        {post.wisdom >= 60 && (
          <span
            className="rounded-full border border-accent-600/40 px-2 py-0.5 font-medium tabular-nums text-accent-700 dark:border-accent-100/40 dark:text-accent-100"
            title="Insight rating (rubric score 0-100)"
          >
            insight {post.wisdom}
          </span>
        )}
        {post.archived === 'TRUE' && (
          <span className="text-stone-400 dark:text-stone-600">archived</span>
        )}
      </header>
      {post.text ? (
        <div
          className="comment-body font-serif text-[15px] leading-[1.65] text-stone-800 dark:text-stone-200"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <p className="font-serif text-sm italic text-stone-400 dark:text-stone-500">
          (no text)
        </p>
      )}
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="self-start text-xs font-medium text-accent-600 underline-offset-2 transition-colors hover:underline dark:text-accent-100"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  )
}