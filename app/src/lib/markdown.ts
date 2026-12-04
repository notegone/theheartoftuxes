import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

// Reddit-style rendering: emphasis, blockquotes, lists, bare URLs,
// single line breaks honored.
const md = new MarkdownIt({
  html: false, // never trust raw HTML in comment text
  linkify: true,
  breaks: true,
})

/**
 * Reddit exports escape ">" as "&gt;", which kills blockquote parsing.
 * Restore leading escaped quotes so "> like this" renders as a quote.
 */
function restoreQuotes(text: string): string {
  return text.replace(/^(&gt;)+/gm, (m) => '>'.repeat(m.length / 4))
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Wrap case-insensitive term matches in <mark> inside every text node.
 * Runs on sanitized DOM, so it can only ever touch text content.
 */
function highlightInDom(root: HTMLElement, terms: string[]): void {
  const cleaned = terms
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .map(escapeRegExp)
  if (cleaned.length === 0) return
  const re = new RegExp(`(${cleaned.join('|')})`, 'gi')

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const textNodes: Text[] = []
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text)

  for (const node of textNodes) {
    const text = node.nodeValue ?? ''
    if (!re.test(text)) continue
    re.lastIndex = 0
    const frag = document.createDocumentFragment()
    let cursor = 0
    for (const m of text.matchAll(re)) {
      const at = m.index ?? 0
      if (at > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, at)))
      const mark = document.createElement('mark')
      mark.textContent = m[0]
      frag.appendChild(mark)
      cursor = at + m[0].length
    }
    if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)))
    node.parentNode?.replaceChild(frag, node)
  }
}

/**
 * Render one comment to safe HTML: markdown -> sanitized DOM -> highlighted.
 */
export function renderCommentHtml(text: string, terms: string[]): string {
  if (!text) return ''
  const rawHtml = md.render(restoreQuotes(text))
  const container = document.createElement('div')
  container.innerHTML = DOMPurify.sanitize(rawHtml)
  highlightInDom(container, terms)
  return container.innerHTML
}