import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { searchSite } from "@/data/siteSearch";
import { usePublicBlogPosts } from "@/lib/publicBlog";
import { SearchFallback, SearchResults } from "./SearchResults";
import { trackNavigation } from "@/lib/navigationAnalytics";

export default function SiteSearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { posts } = usePublicBlogPosts();
  const results = searchSite(query, 12, posts);
  useEffect(() => { if (open) trackNavigation("search_open", "header"); }, [open]);
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="site-search-dialog max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-7">
    <DialogTitle>Search the website</DialogTitle><DialogDescription>Find courses, prices, locations and learning resources.</DialogDescription>
    <form onSubmit={event => { event.preventDefault(); trackNavigation("search_submit", "header", "/search"); onOpenChange(false); navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}>
      <label htmlFor="website-search" className="sr-only">Search courses, packages and resources</label><input id="website-search" type="search" maxLength={150} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'ArrowDown') { event.preventDefault(); document.querySelector<HTMLAnchorElement>('[role="dialog"] a[data-search-result]')?.focus(); } }} className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Try parking, prices or road test" />
      <button type="submit" className="mt-3 min-h-11 rounded-full bg-[#1d52a1] px-5 text-sm font-bold text-white">View All Results</button>
    </form>
    <p role="status" className="text-sm text-slate-600">{!query.trim() ? "Choose a popular destination or start typing." : results.length ? `${results.length} suggestions` : "No matching results. Try another term or choose a destination below."}</p>
    {results.length ? <SearchResults results={results} query={query} onSelect={() => onOpenChange(false)} /> : <SearchFallback onSelect={() => onOpenChange(false)} />}
  </DialogContent></Dialog>;
}
