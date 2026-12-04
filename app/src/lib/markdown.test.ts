import { describe, expect, it } from 'vitest'
import { renderCommentHtml } from './markdown'

describe('renderCommentHtml', () => {
  it('renders reddit-style bold and italic', () => {
    const html = renderCommentHtml('this is **bold** and *italic* text', [])
    expect(html).toContain('<strong>bold</strong>')
    expect(html).toContain('<em>italic</em>')
  })

  it('renders blockquotes from > lines', () => {
    const html = renderCommentHtml('> a quoted line\n\nmy reply', [])
    expect(html).toContain('<blockquote>')
    expect(html).toContain('a quoted line')
  })

  it('converts escaped reddit quotes (&gt;) back to blockquotes', () => {
    const html = renderCommentHtml('&gt; a quoted line\n\nmy reply', [])
    expect(html).toContain('<blockquote>')
  })

  it('linkifies bare URLs', () => {
    const html = renderCommentHtml('see https://example.com/page for more', [])
    expect(html).toContain('<a href="https://example.com/page"')
  })

  it('renders inline markdown links', () => {
    const html = renderCommentHtml('see [this post](https://example.com/x)', [])
    expect(html).toContain('<a href="https://example.com/x"')
    expect(html).toContain('this post</a>')
  })

  it('respects single line breaks (reddit style)', () => {
    const html = renderCommentHtml('line one\nline two', [])
    expect(html).toContain('<br')
  })

  it('renders lists', () => {
    const html = renderCommentHtml('- one\n- two', [])
    expect(html).toContain('<li>one</li>')
  })

  it('highlights search terms case-insensitively inside rendered text', () => {
    const html = renderCommentHtml('The **bodhisattva** vow is taken moment by moment', [
      'bodhisattva',
    ])
    expect(html).toContain('<mark>bodhisattva</mark>')
  })

  it('does not highlight inside tag markup, only text', () => {
    // term appears once in visible text; mark count should be 1
    const html = renderCommentHtml('letting go is the practice', ['letting'])
    expect((html.match(/<mark>/g) ?? []).length).toBe(1)
  })

  it('never produces script elements or event-handler attributes from untrusted text', () => {
    const html = renderCommentHtml('hello <script>alert(1)</script> <img src=x onerror=alert(2)>', [])
    const div = document.createElement('div')
    div.innerHTML = html
    expect(div.querySelector('script')).toBeNull()
    expect(div.querySelector('[onerror]')).toBeNull()
    expect(html).not.toMatch(/<script/i)
    expect(html).toContain('hello')
  })

  it('handles empty text', () => {
    expect(renderCommentHtml('', [])).toBe('')
  })

  it('ignores empty terms safely', () => {
    expect(() => renderCommentHtml('plain text', ['', '  '])).not.toThrow()
    expect(renderCommentHtml('plain text', [''])).toContain('plain text')
  })
})