import type { SeoDocument } from './types';
import plan from './keyphrasePlan.json';

const clean = (text: string) => text.replace(/\s+/g, ' ').replace(/[?!.]+$/, '').trim();
/** Topic suggestions only. No search-volume or ranking claims. Never auto-saves. */
export function suggestKeyphrases(doc: Pick<SeoDocument, 'path' | 'title' | 'html' | 'locale'>): string[] {
  if (!/^en(?:[_-]|$)/i.test(doc.locale)) return [];
  const planned = (plan as Record<string, { keyword: string }>)[doc.path]?.keyword;
  const headings = typeof DOMParser === 'undefined' ? [] : Array.from(new DOMParser().parseFromString(doc.html, 'text/html').querySelectorAll('h1,h2')).slice(0,8).map(node => node.textContent || '');
  const candidates = [planned || '', doc.title.split(/[|:—]/)[0], ...headings].map(clean)
    .filter(value => value.length >= 5 && value.length <= 100 && value.split(/\s+/).length <= 10);
  return [...new Map(candidates.map(value => [value.toLocaleLowerCase('en-CA'), value])).values()].slice(0,3);
}
