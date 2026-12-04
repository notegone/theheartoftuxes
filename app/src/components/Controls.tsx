import type { FilterState, SortMode } from '../lib/filters'

interface Props {
  filters: FilterState
  onChange: (patch: Partial<FilterState>) => void
}

const SORT_LABELS: Record<SortMode, string> = {
  'score-desc': 'Score (high → low)',
  'score-asc': 'Score (low → high)',
  relevance: 'Relevance',
  'length-desc': 'Longest first',
}

export function Controls({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-500 dark:text-stone-400">
      <label className="flex items-center gap-1.5">
        Sort
        <select
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortMode })}
          className="rounded border border-stone-300 bg-white px-1.5 py-1 text-xs text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
        >
          {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
            <option key={mode} value={mode}>
              {SORT_LABELS[mode]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-1.5">
        Min score
        <input
          type="number"
          value={filters.minScore ?? ''}
          placeholder="any"
          onChange={(e) =>
            onChange({
              minScore: e.target.value === '' ? null : Number(e.target.value),
            })
          }
          className="w-16 rounded border border-stone-300 bg-white px-1.5 py-1 text-xs text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
        />
      </label>

      <div className="flex items-center gap-1.5">
        Archived
        <div className="flex overflow-hidden rounded border border-stone-300 dark:border-stone-700">
          {(['any', 'yes', 'no'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ archived: value })}
              className={
                'px-2 py-1 ' +
                (filters.archived === value
                  ? 'bg-stone-700 text-white dark:bg-stone-200 dark:text-stone-900'
                  : 'bg-white text-stone-500 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-400 dark:hover:bg-stone-800')
              }
            >
              {value}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}