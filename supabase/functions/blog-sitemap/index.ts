import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildSitemap, SITE_ORIGIN } from "../_shared/siteSitemap.js";

Deno.serve(async (request) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !key) throw new Error("Missing public database configuration");
    const signal = AbortSignal.timeout(15000);
    // Fixed origin: no caller-supplied URL or privileged key is used.
    const manifestResponse = await fetch(`${SITE_ORIGIN}/seo-sitemap.json`, { signal });
    if (!manifestResponse.ok) throw new Error("Deployed route manifest unavailable");
    const manifest = await manifestResponse.json();
    if (!Array.isArray(manifest) || manifest.length > 50000) throw new Error("Invalid route manifest");
    const client = createClient(url, key, { auth: { persistSession: false } });
    const rows = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await client.from("public_blog_posts")
        .select("slug,snapshot,published_at,updated_at")
        .order("slug").range(offset, offset + 499).abortSignal(signal);
      if (error) throw error;
      rows.push(...(data ?? []));
      if (!data || data.length < 500) break;
      if (rows.length > 50000) throw new Error("Sitemap requires pagination into an index");
    }
    const publishedPages = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await client.from("public_seo_pages")
        .select("path,metadata,updated_at").order("path")
        .range(offset, offset + 499).abortSignal(signal);
      if (error) throw error;
      publishedPages.push(...(data ?? []));
      if (!data || data.length < 500) break;
      if (publishedPages.length > 50000) throw new Error("Sitemap requires pagination into an index");
    }
    const xml = buildSitemap(manifest, rows, Date.now(), publishedPages);
    return new Response(request.method === "HEAD" ? null : xml, { headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    console.error("Sitemap unavailable:", error instanceof Error ? error.message : "unknown error");
    return new Response(request.method === "HEAD" ? null : "Sitemap temporarily unavailable", {
      status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }
});
