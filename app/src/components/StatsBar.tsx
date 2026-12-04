interface Props {
  total: number
  posts: { subreddit: string; score: number }[]
  resultCount: number | null
}

export function StatsBar({ total, posts, resultCount }: Props) {
  const subreddits = new Set(posts.map((p) => p.subreddit)).size
  let min = Infinity
  let max = -Infinity
  for (const p of posts) {
    if (p.score < min) min = p.score
    if (p.score > max) max = p.score
  }
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
      <span>
        <strong className="font-medium text-stone-800 dark:text-stone-100">
          {total.toLocaleString()}
        </strong>{' '}
        comments
      </span>
      <span>
        <strong className="font-medium text-stone-800 dark:text-stone-100">
          {subreddits}
        </strong>{' '}
        subreddits
      </span>
      {Number.isFinite(min) && (
        <span>
          scores{' '}
          <strong className="font-medium text-stone-800 dark:text-stone-100">
            {min} to {max}
          </strong>
        </span>
      )}
      {resultCount !== null && (
        <span>
          <strong className="font-medium text-stone-800 dark:text-stone-100">
            {resultCount.toLocaleString()}
          </strong>{' '}
          matching
        </span>
      )}
    </div>
  )
}