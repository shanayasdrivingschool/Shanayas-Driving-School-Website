import DOMPurify from 'dompurify';
import type { SeoMark } from './types';
export const safeSeoHtml = (html: string) => typeof window === 'undefined' ? '' : DOMPurify.sanitize(html, {
  USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe'], FORBID_ATTR: ['style', 'id'],
});
export const safeFeedback = (html: string) => typeof window === 'undefined' ? '' : DOMPurify.sanitize(html, {
  ALLOWED_TAGS: ['a', 'strong', 'b', 'em', 'i', 'code', 'br'], ALLOWED_ATTR: ['href', 'title'],
});
/** Marks only a disposable preview. Never writes highlighted HTML into content. */
export function highlightMarks(html: string, marks: SeoMark[]): string {
  if (typeof DOMParser === 'undefined') return '';
  let marked = html;
  // Source offsets refer to the original input. Apply right-to-left so earlier
  // offsets stay valid; reject overlapping ranges and ranges inside tags.
  let boundary = html.length;
  const positions = marks.filter(mark => mark.position && !mark.original).map(mark => mark.position!)
    .sort((a, b) => b.startOffset - a.startOffset);
  for (const { startOffset: start, endOffset: end } of positions) {
    if (start < 0 || end <= start || end > boundary || end > html.length) continue;
    if (html.lastIndexOf('<', start) > html.lastIndexOf('>', start)) continue;
    marked = marked.slice(0, start) + '<mark class="yoast-text-mark">' + marked.slice(start, end) + '</mark>' + marked.slice(end);
    boundary = start;
  }
  const seen = new Set<string>();
  for (const mark of marks) {
    if (!mark.original || !mark.marked || seen.has(mark.original)) continue;
    if (mark.fieldsToMark?.length && !mark.fieldsToMark.some(field => ['text', 'heading', 'headings', 'content'].includes(field))) continue;
    seen.add(mark.original);
    // Restrict replacement to text/element content, never an attribute value.
    const doc = new DOMParser().parseFromString(marked, 'text/html');
    // Yoast 3.7 uses a custom wrapper. Convert it before sanitizing so the
    // highlight survives without allowing arbitrary custom elements.
    const replacement = safeSeoHtml(mark.marked.replace(/<(\/?)yoastmark\b/gi, '<$1mark'));
    if (!mark.original.includes('<')) {
      const original = new DOMParser().parseFromString(mark.original, 'text/html').body.textContent || mark.original;
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      for (const node of nodes) {
        if (node.parentElement?.closest('mark, .yoast-text-mark') || !node.data.includes(original)) continue;
        const fragment = doc.createDocumentFragment();
        const pieces = node.data.split(original);
        pieces.forEach((piece, index) => {
          if (index) {
            const template = doc.createElement('template'); template.innerHTML = replacement;
            fragment.append(template.content.cloneNode(true));
          }
          fragment.append(doc.createTextNode(piece));
        });
        node.replaceWith(fragment);
      }
      marked = doc.body.innerHTML;
      continue;
    }
    const candidates = Array.from(doc.body.querySelectorAll('*')).reverse();
    for (const element of candidates) {
      if (element.querySelector('mark, .yoast-text-mark')) continue;
      const source = element.innerHTML;
      const index = source.indexOf(mark.original);
      if (index < 0 || source.lastIndexOf('<', index) > source.lastIndexOf('>', index)) continue;
      let next = source;
      for (let offset = source.lastIndexOf(mark.original); offset >= 0; offset = source.lastIndexOf(mark.original, offset - 1)) {
        if (source.lastIndexOf('<', offset) <= source.lastIndexOf('>', offset)) {
          next = next.slice(0, offset) + replacement + next.slice(offset + mark.original.length);
        }
        if (offset === 0) break;
      }
      element.innerHTML = next;
    }
    marked = doc.body.innerHTML;
  }
  return safeSeoHtml(marked);
}
