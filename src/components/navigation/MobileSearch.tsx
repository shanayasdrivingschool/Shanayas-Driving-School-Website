import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchSite } from "@/data/siteSearch";
import { usePublicBlogPosts } from "@/lib/publicBlog";
import { SearchResults, SearchFallback } from "./SearchResults";
import { trackNavigation } from "@/lib/navigationAnalytics";
export default function MobileSearch({ onSelect }: { onSelect: () => void }) {
  const [query, setQuery] = useState("");
  const { posts } = usePublicBlogPosts(); const navigate = useNavigate();
  const results = searchSite(query, 8, posts);
  return <div className="mb-6"><form onSubmit={event => { event.preventDefault(); trackNavigation("search_submit", "mobile_menu", "/search"); onSelect(); navigate(`/search?q=${encodeURIComponent(query.trim())}`); }}>
    <input aria-label="Search the website" type="search" maxLength={150} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); event.currentTarget.closest("form")?.parentElement?.querySelector<HTMLAnchorElement>("[data-search-result]")?.focus(); } }} placeholder="Search the site" className="min-h-12 w-full rounded-full border border-white/30 bg-white/10 px-4 text-base text-white placeholder:text-white/70" />
    {query.trim() && <button className="min-h-11 text-sm font-bold text-[#F5C518]">View All Results</button>}
  </form>{query.trim() && <div className="mt-2 rounded-xl bg-white p-3"><p role="status" className="text-sm text-slate-600">{results.length ? `${results.length} suggestions` : "No matching results. Try another term or a destination below."}</p>{results.length ? <SearchResults results={results} query={query} onSelect={onSelect} /> : <SearchFallback onSelect={onSelect} />}</div>}</div>;
}
