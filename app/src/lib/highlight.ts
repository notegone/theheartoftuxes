export interface Segment {
  text: string
  match: boolean
}

/**
 * Split `text` into segments, marking case-insensitive occurrences of any
 * term as `match: true`. Terms are treated as plain substrings; empty terms
 * are ignored. Never throws.
 */
export function highlightMatches(text: string, terms: string[]): Segment[] {
  if (!text) return []
  const cleaned = terms.filter((t) => t && t.trim().length > 0)
  if (cleaned.length === 0) return [{ text, match: false }]

  const lower = text.toLowerCase()
  const ranges: [number, number][] = []
  for (const term of cleaned) {
    const needle = term.toLowerCase()
    let from = 0
    for (;;) {
      const at = lower.indexOf(needle, from)
      if (at === -1) break
      ranges.push([at, at + needle.length])
      from = at + needle.length
    }
  }
  if (ranges.length === 0) return [{ text, match: false }]

  // Merge overlapping ranges.
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const [start, end] of ranges) {
    const last = merged[merged.length - 1]
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }

  const segments: Segment[] = []
  let cursor = 0
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false })
    }
    segments.push({ text: text.slice(start, end), match: true })
    cursor = end
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false })
  }
  return segments
}