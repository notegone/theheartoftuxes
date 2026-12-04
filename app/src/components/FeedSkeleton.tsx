export function FeedSkeleton() {
  return (
    <div
      aria-hidden
      className="animate-pulse space-y-6 border-t border-stone-200/80 pt-4 dark:border-stone-800/80"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="space-y-2.5">
          <div className="flex gap-2.5">
            <div className="h-4 w-24 rounded-full bg-stone-200 dark:bg-stone-800" />
            <div className="h-4 w-12 rounded bg-stone-200 dark:bg-stone-800" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-11/12 rounded bg-stone-200 dark:bg-stone-800" />
            <div className="h-3.5 w-10/12 rounded bg-stone-200 dark:bg-stone-800" />
            <div className="h-3.5 w-7/12 rounded bg-stone-200 dark:bg-stone-800" />
          </div>
        </div>
      ))}
    </div>
  )
}