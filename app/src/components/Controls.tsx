import type { FilterState, SortMode } from '../lib/filters'

interface Props {
  filters: FilterState
  onChange: (patch: Partial<FilterState>) => void
}

const SORT_LABELS: Record<SortMode, string> = {
  'score-desc': 'Score, high to low',
  'score-asc': 'Score, low to high',
  relevance: 'Relevance',
  'wisdom-desc': 'Insight rating',
  'length-desc': 'Longest first',
}

const selectClass =
  'rounded-md border border-stone-300 bg-white px-1.5 py-1 text-xs text-stone-700 focus:border-accent-600 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200'

export function Controls({ filters, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-500 dark:text-stone-400">
      <label className="flex items-center gap-1.5">
        Sort
        <select
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortMode })}
          className={selectClass}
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
          className={`w-16 ${selectClass}`}
        />
      </label>

      <label className="flex items-center gap-1.5">
        Min insight
        <input
          type="number"
          min={0}
          max={100}
          value={filters.minWisdom ?? ''}
          placeholder="any"
          onChange={(e) =>
            onChange({
              minWisdom:
                e.target.value === '' ? null : Number(e.target.value),
            })
          }
          className={`w-16 ${selectClass}`}
        />
      </label>

      <div className="flex items-center gap-1.5">
        Archived
        <div className="flex overflow-hidden rounded-md border border-stone-300 dark:border-stone-700">
          {(['any', 'yes', 'no'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange({ archived: value })}
              className={
                'px-2 py-1 transition-colors ' +
                (filters.archived === value
                  ? 'bg-accent-600 text-white dark:bg-accent-100 dark:text-stone-900'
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