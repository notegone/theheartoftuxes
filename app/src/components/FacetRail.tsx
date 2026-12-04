interface Props {
  counts: Map<string, number>
  selected: string[]
  onToggle: (subreddit: string) => void
  onReset: () => void
}

export function FacetRail({ counts, selected, onToggle, onReset }: Props) {
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  return (
    <nav aria-label="Subreddits" className="text-sm">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          Subreddits
        </h2>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-stone-400 underline-offset-2 transition-colors hover:text-accent-600 hover:underline dark:hover:text-accent-100"
          >
            clear
          </button>
        )}
      </div>
      <ul className="max-h-[62vh] space-y-0.5 overflow-y-auto pr-1">
        {sorted.map(([sub, count]) => {
          const active = selected.includes(sub)
          return (
            <li key={sub}>
              <label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-stone-200/60 dark:hover:bg-stone-800/60">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => onToggle(sub)}
                  className="h-3.5 w-3.5 accent-accent-600"
                />
                <span
                  className={
                    'flex-1 truncate ' +
                    (active
                      ? 'font-medium text-stone-900 dark:text-stone-100'
                      : 'text-stone-600 dark:text-stone-300')
                  }
                >
                  {sub}
                </span>
                <span className="text-xs tabular-nums text-stone-400 dark:text-stone-500">
                  {count.toLocaleString()}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}