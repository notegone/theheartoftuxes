import { describe, expect, it } from 'vitest'
import { highlightMatches } from './highlight'

describe('highlightMatches', () => {
  it('splits around a matched term, case-insensitively', () => {
    const segs = highlightMatches('Letting go is the practice', ['letting'])
    expect(segs).toEqual([
      { text: 'Letting', match: true },
      { text: ' go is the practice', match: false },
    ])
  })

  it('highlights every occurrence of multiple terms', () => {
    const segs = highlightMatches('mind and heart and mind', ['mind', 'heart'])
    const matched = segs.filter((s) => s.match).map((s) => s.text)
    expect(matched).toEqual(['mind', 'heart', 'mind'])
  })

  it('returns a single non-matching segment when nothing matches', () => {
    expect(highlightMatches('hello world', ['zebra'])).toEqual([
      { text: 'hello world', match: false },
    ])
  })

  it('is safe with empty terms (no throw, whole text unmatched)', () => {
    expect(highlightMatches('hello', [])).toEqual([
      { text: 'hello', match: false },
    ])
    expect(highlightMatches('hello', [''])).toEqual([
      { text: 'hello', match: false },
    ])
  })

  it('is safe with empty text', () => {
    expect(highlightMatches('', ['x'])).toEqual([])
  })

  it('handles a match at the very start and end', () => {
    const segs = highlightMatches('cat cat', ['cat'])
    expect(segs.filter((s) => s.match)).toHaveLength(2)
  })
})