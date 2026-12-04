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
        seg.match ? (
          <mark key={i} className="rounded-sm bg-amber-200 px-0.5 text-inherit">
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  )
}

export function PostCard({ post, terms }: Props) {
  const [expanded, setExpanded] = useState(false)
  const isLong = post.text.length > COLLAPSED_CHARS
  const shown = expanded || !isLong ? post.text : post.text.slice(0, COLLAPSED_CHARS) + '…'

  return (
    <article className="flex h-full flex-col gap-1.5 border-b border-stone-200 px-4 py-3 dark:border-stone-800">
      <header className="flex items-center gap-2 text-xs">
        <span className="rounded-full bg-stone-200 px-2 py-0.5 font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">
          r/{post.subreddit || 'unknown'}
        </span>
        <span
          className="tabular-nums text-stone-500 dark:text-stone-400"
          title={`${post.ups} ups / ${post.downs} downs`}
        >
          ▲ {post.score}
        </span>
        {post.archived === 'TRUE' && (
          <span className="text-stone-400 dark:text-stone-500">archived</span>
        )}
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-stone-400 underline-offset-2 hover:text-stone-700 hover:underline dark:text-stone-500 dark:hover:text-stone-200"
        >
          Reddit ↗
        </a>
      </header>
      {post.text ? (
        <div
          className={
            'text-sm leading-relaxed text-stone-800 dark:text-stone-200 ' +
            (expanded
              ? 'max-h-32 overflow-y-auto pr-1'
              : 'line-clamp-4')
          }
        >
          <Text text={shown} terms={terms} />
        </div>
      ) : (
        <p className="text-sm italic text-stone-400">(no text)</p>
      )}
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="self-start text-xs font-medium text-stone-500 underline-offset-2 hover:underline dark:text-stone-400"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  )
}