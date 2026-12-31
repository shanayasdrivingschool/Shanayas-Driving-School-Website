export const SITE_ORIGIN = "https://www.shanayasdrivingschool.com";

const escapeXml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

const validDate = (value) => {
  if (!value || Number.isNaN(Date.parse(value))) return undefined;
  return new Date(value).toISOString();
};

export function buildSitemap(pages, publishedRows = [], now = Date.now(), publishedPages = []) {
  const entries = new Map(pages.map((page) => [page.path, page]));
  for (const row of publishedRows) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)) continue;
    if (!validDate(row.published_at) || Date.parse(row.published_at) > now) continue;
    const snapshot = row.snapshot ?? {};
    const path = `/blog/${row.slug}/`;
    const page = {
      path, canonicalPath: snapshot.canonicalPath || path,
      robots: snapshot.robots || "index, follow",
      lastmod: snapshot.dateModified || row.updated_at,
    };
    // Match the site's code/CMS freshness rule.
    const previous = entries.get(path);
    if (previous && Date.parse(previous.lastmod) > Date.parse(page.lastmod)) continue;
    entries.set(path, page);
  }
  // Page metadata can be published independently of its source-controlled body.
  // Only existing deployed routes belong in this sitemap.
  for (const row of publishedPages) {
    const page = entries.get(row.path);
    if (!page || !row.metadata || typeof row.metadata !== "object") continue;
    entries.set(row.path, {
      ...page,
      robots: row.metadata.robots || page.robots,
      canonicalPath: row.metadata.canonicalPath || row.path,
      lastmod: row.updated_at || page.lastmod,
    });
  }
  const urls = [...entries.values()].sort((a, b) => a.path.localeCompare(b.path)).flatMap((page) => {
    if (typeof page.path !== "string" || !page.path.startsWith("/") || page.path.startsWith("//")) return [];
    if (String(page.robots ?? "").toLowerCase().includes("noindex")) return [];
    try {
      const own = new URL(page.path, SITE_ORIGIN);
      const canonical = new URL(page.canonicalPath || page.path, SITE_ORIGIN);
      if (own.origin !== SITE_ORIGIN || own.search || own.hash || own.href !== canonical.href) return [];
      const lastmod = validDate(page.lastmod);
      return [`  <url><loc>${escapeXml(own.href)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`];
    } catch { return []; }
  });
  if (urls.length > 50000) throw new Error("Sitemap requires an index above 50,000 URLs.");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
