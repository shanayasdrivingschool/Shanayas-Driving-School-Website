import { buildSitemap } from "../supabase/functions/_shared/siteSitemap.js";
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { loadEnv } from 'vite';

export async function buildSeoStudioArtifacts(distDir, routes) {
  const env = { ...loadEnv(process.env.NODE_ENV || 'production', process.cwd(), ''), ...process.env };
  let overrides = [];
  // Opt in only once the migration exists. A configured build must fail if the
  // published metadata endpoint cannot be read, rather than silently revert it.
  if (env.SEO_STUDIO_ENABLED === 'true') {
    if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) throw new Error('SEO Studio requires the public Supabase URL and anon key.');
    for (let offset=0;;offset+=500) {
      const response = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/public_seo_pages?select=path,metadata,updated_at&order=path&offset=${offset}&limit=500`, {
        headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` }, signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(`Published SEO metadata load failed: HTTP ${response.status}`);
      const batch = await response.json(); overrides.push(...batch); if(batch.length<500)break;
    }
  }
  const normalize = value => value.replace(/\/+$/,'') || '/';
  const metadata = Object.fromEntries(overrides.map(item=>[normalize(item.path),item.metadata]));
  const inventory = [];
  const sitemapFile = path.join(distDir,'sitemap.xml');
  const sitemap = new JSDOM(await readFile(sitemapFile,'utf8'),{contentType:'text/xml'});
  for (const route of routes) {
    if (/^\/(?:admin|seo|affiliate|checkout|cart|ref)(?:\/|$)/.test(route.path)) continue;
    const filename = route.path === '/' ? path.join(distDir,'index.html') : path.join(distDir,route.path,'index.html');
    const dom = new JSDOM(await readFile(filename,'utf8'));
    const doc = dom.window.document;
    const meta = (key,property=false) => doc.querySelector(`meta[${property?'property':'name'}="${key}"]`)?.getAttribute('content') || '';
    const fields = { focusKeyword:'', seoTitle:doc.title, metaDescription:meta('description'), slug:route.path.split('/').filter(Boolean).pop() || '',
      canonicalPath:doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '', robots:meta('robots').includes('noindex') ? (meta('robots').includes('nofollow')?'noindex, nofollow':'noindex, follow') : (meta('robots').includes('nofollow')?'index, nofollow':'index, follow'),
      ogTitle:meta('og:title',true),ogDescription:meta('og:description',true),ogImageUrl:meta('og:image',true),schemaType:'Article',
      seoOptions:{synonyms:'',relatedKeyphrases:[],cornerstone:false,inclusiveLanguage:false,pageType:'WebPage'} };
    const override = metadata[normalize(route.path)];
    if (!override && (route.pageType || route.knowledgeGraph)) {
      const canonical=doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      const schema=doc.createElement('script');schema.type='application/ld+json';schema.id='seo-studio-schema';
      schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[
        {'@type':route.pageType || 'WebPage','@id':`${canonical}#webpage`,url:canonical,name:doc.title},
        ...(route.knowledgeGraph?[{'@id':'https://www.shanayasdrivingschool.com/#seo-identity',...route.knowledgeGraph}]:[]),
      ]}).replace(/</g,'\\u003c');doc.head.append(schema);
      await writeFile(filename,dom.serialize());
    }
    if (override) {
      const setMeta = (key,value,property=false) => { let element=doc.querySelector(`meta[${property?'property':'name'}="${key}"]`); if(!element){element=doc.createElement('meta');element.setAttribute(property?'property':'name',key);doc.head.append(element);}element.setAttribute('content',value || ''); };
      doc.title=override.seoTitle || doc.title;
      setMeta('description',override.metaDescription);setMeta('robots',override.robots);
      const origin=env.VITE_SITE_URL || 'https://www.shanayasdrivingschool.com';
      const canonical=new URL(override.canonicalPath || route.path,origin).href;
      const link=doc.querySelector('link[rel="canonical"]');if(link)link.setAttribute('href',canonical);
      setMeta('og:url',canonical,true);
      for(const [name,value] of [['title',override.ogTitle||override.seoTitle],['description',override.ogDescription||override.metaDescription],['image',override.ogImageUrl]]){setMeta(`og:${name}`,value,true);setMeta(`twitter:${name}`,value);}
      const schema=doc.createElement('script');schema.type='application/ld+json';schema.id='seo-studio-schema';
      schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[
        {'@type':override.pageType||'WebPage','@id':`${canonical}#webpage`,url:canonical,name:doc.title,description:override.metaDescription},
        ...(override.knowledgeGraph?[{'@id':`${origin}/#seo-identity`,...override.knowledgeGraph}]:[]),
      ]}).replace(/</g,'\\u003c');doc.head.append(schema);
      await writeFile(filename,dom.serialize());
      for(const entry of Array.from(sitemap.window.document.querySelectorAll('url'))){
        const loc=entry.querySelector('loc')?.textContent;
        if(loc && normalize(new URL(loc).pathname)===normalize(route.path) && (override.robots?.includes('noindex') || normalize(new URL(canonical).pathname)!==normalize(route.path) || new URL(canonical).origin!==origin)) entry.remove();
      }
    }
    if (!/^\/blog\/[^/]+\/?$/.test(route.path)) {
      const content=doc.querySelector('#root main') || doc.querySelector('main:not(#seo-fallback)') || doc.querySelector('#seo-fallback');
      if (!content) throw new Error(`Missing analysis content for ${route.path}`);
      const clone=content.cloneNode(true);clone.querySelectorAll('script,style,noscript,nav,footer').forEach(node=>node.remove());
      fields._capture={source:'build-fallback',capturedAt:new Date().toISOString(),words:(clone.textContent||'').trim().split(/\s+/).length,images:clone.querySelectorAll('img').length,links:clone.querySelectorAll('a[href]').length};
      inventory.push({path:route.path,title:doc.querySelector('h1')?.textContent?.trim()||doc.title,html:clone.innerHTML,locale:(doc.documentElement.lang||'en_CA').replace('-','_'),fields});
    }
    dom.window.close();
  }
  const sitemapPages = JSON.parse(await readFile(path.join(distDir, 'seo-sitemap.json'), 'utf8'));
  await writeFile(sitemapFile, buildSitemap(sitemapPages, [], Date.now(), overrides));
  sitemap.window.close();
  // The runtime and static output consume the same published overrides.
  await writeFile(path.join(distDir,'public-seo-metadata.json'),JSON.stringify(metadata));
  await writeFile(path.join(distDir,'seo-inventory.json'),JSON.stringify({generatedAt:new Date().toISOString(),pages:inventory}));
  console.log(`SEO Studio: ${inventory.length} page inventory entries, ${overrides.length} published overrides.`);
}
