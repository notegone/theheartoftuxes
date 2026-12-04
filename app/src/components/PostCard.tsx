import { useState } from 'react'
import { highlightMatches } from '../lib/highlight'
import type { Post } from '../lib/types'

const COLLAPSED_CHARS = 280

interface Props {
  post: Post
  terms: string[]
}

function Text({ text, terms }: { text: string; terms: string[] }) {
  return (
    <>
      {highlightMatches(text, terms).map((seg, i) =>
        seg.match ? <mark key={i}>{seg.text}</mark> : <span key={i}>{seg.text}</span>,
      )}
    </>
  )
}

export function PostCard({ post, terms }: Props) {
  const [expanded, setExpanded] = useState(false)
  const isLong = post.text.length > COLLAPSED_CHARS
  const shown =
    expanded || !isLong ? post.text : post.text.slice(0, COLLAPSED_CHARS) + '…'

  return (
    <article className="flex h-full flex-col gap-2 border-b border-stone-200/80 px-1 py-4 dark:border-stone-800/80">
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
        {post.archived === 'TRUE' && (
          <span className="text-stone-400 dark:text-stone-600">archived</span>
        )}
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-stone-400 underline-offset-2 transition-colors hover:text-accent-600 hover:underline dark:text-stone-500 dark:hover:text-accent-100"
        >
          View on Reddit
        </a>
      </header>
      {post.text ? (
        <div
          className={
            'font-serif text-[15px] leading-[1.65] text-stone-800 dark:text-stone-200 ' +
            (expanded ? 'max-h-36 overflow-y-auto pr-2' : 'line-clamp-4')
          }
        >
          <Text text={shown} terms={terms} />
        </div>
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