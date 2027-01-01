import type { SiteSearchItem } from "@/data/siteSearch";
import { NavigationLink } from "./NavigationLink";

export function HighlightMatch({ text, query }: { text: string; query: string }) {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return <>{text}</>;
  const pattern = new RegExp(`(${terms.join("|")})`, "gi");
  return <>{text.split(pattern).map((part, i) => i % 2 ? <mark key={i} className="rounded bg-blue-100 text-inherit">{part}</mark> : part)}</>;
}
export const SearchFallback = ({ onSelect }: { onSelect?: () => void }) => <div className="flex flex-wrap gap-2 py-3">{[["Browse Courses", "/courses/"], ["View Packages", "/packages/"], ["Request a Free Trial", "/free-trial/"], ["Contact Us", "/contact/"]].map(([label, href]) => <NavigationLink placement="search_empty" key={href} to={href} onClick={onSelect} className="inline-flex min-h-11 items-center rounded-full border border-blue-200 px-4 text-sm font-semibold text-[#1d52a1] hover:bg-blue-50">{label}</NavigationLink>)}</div>;
export function SearchResults({ results, query, onSelect }: { results: SiteSearchItem[]; query: string; onSelect?: () => void }) {
  const groups = [...new Set(results.map(item => item.type))];
  return <div onKeyDown={event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[data-search-result]')];
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index < 0) return;
    event.preventDefault();
    links[event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus();
  }}>{groups.map(type => <section key={type} aria-label={`${type} results`} className="mt-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{type}</h3><ul className="space-y-2">{results.filter(item => item.type === type).map(item => <li key={item.href}><NavigationLink data-search-result placement="search_result" to={item.href} onClick={onSelect} className="block min-h-11 rounded-xl border border-slate-200 p-3 text-slate-900 hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><span className="font-bold"><HighlightMatch text={item.title} query={query} /></span><p className="mt-1 text-sm text-slate-600"><HighlightMatch text={item.description} query={query} /></p></NavigationLink></li>)}</ul></section>)}</div>;
}
