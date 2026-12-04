import { useState, type FormEvent } from 'react'

interface Props {
  onUnlock: (password: string) => void
  error: string | null
  busy: boolean
}

export function PasswordGate({ onUnlock, error, busy }: Props) {
  const [value, setValue] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (value.trim()) onUnlock(value)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-serif text-2xl font-medium tracking-tight text-stone-900 dark:text-stone-100">
          TheHeartOfTuxes
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-stone-500 dark:text-stone-400">
          A private reading archive. Enter the password to unlock.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoFocus
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-accent-600 focus:outline-none focus:ring-1 focus:ring-accent-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-accent-100 dark:focus:ring-accent-100"
          />
          <button
            type="submit"
            disabled={busy || !value.trim()}
            className="w-full rounded-lg bg-accent-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent-100 dark:text-stone-900 dark:hover:bg-white"
          >
            {busy ? 'Unlocking…' : 'Unlock'}
          </button>
          {error && (
            <p role="alert" className="text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}