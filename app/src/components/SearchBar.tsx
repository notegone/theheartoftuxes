interface Props {
  value: string
  onChange: (value: string) => void
  resultCount: number | null
}

export function SearchBar({ value, onChange, resultCount }: Props) {
  return (
    <div className="relative">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder='Search the archive. Try "letting go", "wu wei", or "discipline".'
        aria-label="Search comments"
        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 pr-20 text-sm text-stone-900 shadow-xs placeholder:text-stone-400 focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-accent-100 dark:focus:ring-accent-100"
      />
      <div className="absolute inset-y-0 right-3 flex items-center gap-2 text-xs text-stone-400">
        {value && resultCount !== null && (
          <span className="tabular-nums">{resultCount.toLocaleString()}</span>
        )}
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="rounded px-1 text-stone-400 transition-colors hover:text-stone-700 dark:hover:text-stone-200"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  )
}