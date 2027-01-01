import { usePublicBlogPosts } from "@/lib/publicBlog";
import { SearchResults, SearchFallback } from "@/components/navigation/SearchResults";
import { trackNavigation } from "@/lib/navigationAnalytics";
import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import PageNameSection from "@/components/PageNameSection";
import SiteFooter from "@/components/SiteFooter";
import { searchSite } from "@/data/siteSearch";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const [searchValue, setSearchValue] = useState(query);
  const { posts } = usePublicBlogPosts();
  const results = searchSite(searchValue, 50, posts);

  useEffect(() => {
    setSearchValue(query);
  }, [query]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    trackNavigation("search_submit", "search_page", "/search");
    const nextQuery = searchValue.trim();

    if (!nextQuery) {
      setSearchParams({});
      return;
    }

    setSearchParams({ q: nextQuery });
  };

  return (
    <main className="min-h-screen bg-white">
      <PageNameSection
        eyebrow="Search"
        title="Find what you need"
        description="Search packages, courses, resources, and blog posts from one place."
        backgroundImage="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80"
        titleClassName="text-[#F5C518]"
      />

      <AnimatedSection>
        <section className="border-b border-slate-200 bg-gray-50 py-8">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <form onSubmit={handleSubmit} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search packages, courses, resources, or blog posts..."
                className="w-full rounded-full border border-slate-300 bg-white py-4 pl-12 pr-36 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-[#1d52a1] focus:outline-none focus:ring-2 focus:ring-[#1d52a1]/20 sm:text-base"
                aria-label="Search the website"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full bg-[#1d52a1] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#174291]"
              >
                Search
              </button>
            </form>
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <section className="py-14 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p role="status" className="text-sm text-slate-600">{!searchValue.trim() ? "Start typing to find courses, locations and resources." : `${results.length} results for “${searchValue}”`}</p>
            {results.length ? <SearchResults results={results} query={searchValue} /> : <SearchFallback />}

          </div>
        </section>
      </AnimatedSection>

      <SiteFooter />
    </main>
  );
};

export default SearchPage;
