import { requireBlogEditorUser } from '@/lib/seoAccess';
import { mapBlogPost } from '@/lib/seoApi';
import { blogAnalysisHtml, documentKey } from './model';
import { defaultSeoOptions, defaultSeoSettings, type SeoDocument, type SeoFields, type SeoSettings, type CachedAnalysis } from './types';
import type { AdminBlogPostUpsertInput } from '@/lib/blogAdmin';

const fieldsFrom = (value: Record<string, unknown>): SeoFields => ({
  focusKeyword: String(value.focusKeyword || ''), seoTitle: String(value.seoTitle || ''), metaDescription: String(value.metaDescription || ''),
  slug: String(value.slug || ''), canonicalPath: String(value.canonicalPath || ''), robots: (value.robots || 'index, follow') as SeoFields['robots'],
  ogTitle: String(value.ogTitle || ''), ogDescription: String(value.ogDescription || ''), ogImageUrl: String(value.ogImageUrl || ''),
  schemaType: (value.schemaType || 'Article') as SeoFields['schemaType'], seoOptions: { ...defaultSeoOptions, ...value.seoOptions as object },
});
async function allRows(table: string) {
  const { client } = await requireBlogEditorUser();
  const rows: Record<string, unknown>[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client.from(table).select('*').order(table === 'seo_analysis_cache' ? 'document_key' : 'id').order(table === 'seo_analysis_cache' ? 'scope' : 'id').range(offset, offset + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
export async function getSeoDocuments(): Promise<SeoDocument[]> {
  const [posts, pages, published] = await Promise.all([allRows('blog_posts'), allRows('seo_pages'), getPublicPageMetadata()]);
  return mapSeoDocuments(posts, pages, published);
}
export function mapSeoDocuments(posts: Record<string, unknown>[], pages: Record<string, unknown>[], published: {page_id: string; metadata: Record<string, unknown>}[]): SeoDocument[] {
  return [
    ...posts.map(row => {
      const post = mapBlogPost(row);
      const snapshot = post.publishedSnapshot;
      const publishedPost = snapshot ? { ...post, ...snapshot, relatedSlugs: snapshot.relatedSlugs || [], faqs: snapshot.faqs || [] } as AdminBlogPostUpsertInput : null;
      return { ...fieldsFrom(post as unknown as Record<string, unknown>), id: post.id, kind: 'post' as const, title: post.title,
        path: `/blog/${post.slug}/`, html: blogAnalysisHtml(post), locale: 'en_CA', updatedAt: post.updatedAt,
        capture: { source: 'cms' as const, capturedAt: post.updatedAt }, published: Boolean(snapshot), publishedFields: snapshot ? { ...fieldsFrom({ ...snapshot, ...row.published_seo_context as object }),
          title: String(snapshot.title), html: blogAnalysisHtml(publishedPost!), locale: 'en_CA' } : null };
    }),
    ...pages.map(row => {
      const base = row.source_fields as Record<string, unknown>;
      const live = published.find(page => page.page_id === row.id)?.metadata || base;
      return { ...fieldsFrom(row.fields as Record<string, unknown>), id: String(row.id), kind: 'page' as const, title: String(row.title),
        capture: base._capture as SeoDocument['capture'], path: String(row.path), html: String(row.html), locale: String(row.locale), updatedAt: String(row.updated_at), published: true,
        publishedFields: { ...fieldsFrom({ ...live, ...row.published_seo_context as object }), title: String(row.title), html: String(row.html), locale: String(row.locale) } };
    }),
  ];
}
export async function getPublicPageMetadata(): Promise<{ page_id: string; path: string; metadata: Record<string, unknown> }[]> {
  const { client } = await requireBlogEditorUser();
  const values = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client.from('public_seo_pages').select('page_id,path,metadata').order('page_id').range(offset, offset + 499);
    if (error) throw error;
    values.push(...data);
    if (data.length < 500) return values;
  }
}
export async function getSeoSettings(): Promise<{ settings: SeoSettings; updatedAt: string }> {
  const { client } = await requireBlogEditorUser();
  const { data, error } = await client.from('seo_settings').select('*').eq('id', true).single();
  if (error) throw error;
  return { settings: { ...defaultSeoSettings, ...data.settings }, updatedAt: data.updated_at };
}
export async function saveSeoSettings(settings: SeoSettings, updatedAt: string) {
  if (!settings.siteName.trim() || !settings.identityName.trim()) throw new Error('Site and identity names are required.');
  if (!/^https:\/\//.test(settings.siteUrl)) throw new Error('The site URL must use HTTPS.');
  for (const url of [settings.logoUrl, settings.defaultOgImage, ...settings.socialProfiles].filter(Boolean)) {
    if (!/^https:\/\//.test(url)) throw new Error('Logo, image and social profile URLs must use HTTPS.');
  }
  const { client } = await requireBlogEditorUser();
  const cleanSettings = { ...settings, siteUrl: new URL(settings.siteUrl).origin, socialProfiles: settings.socialProfiles.map(value => value.trim()).filter(Boolean) };
  const { data, error } = await client.from('seo_settings').update({ settings: cleanSettings }).eq('id', true).eq('updated_at', updatedAt).select('id');
  if (error) throw error;
  if (!data.length) throw new Error('Defaults changed in another session. Reload before saving.');
}
export async function saveBulkSeo(docs: SeoDocument[]) {
  const { client } = await requireBlogEditorUser();
  const { error } = await client.rpc('save_seo_bulk', { changes: docs.map(doc => ({ id: doc.id, kind: doc.kind, updatedAt: doc.updatedAt,
    focusKeyword: doc.focusKeyword, seoTitle: doc.seoTitle, metaDescription: doc.metaDescription, cornerstone: doc.seoOptions?.cornerstone || false })) });
  if (error) throw error;
}
export async function saveSeoPage(doc: SeoDocument) {
  const { client } = await requireBlogEditorUser();
  const { data, error } = await client.from('seo_pages').update({ fields: fieldsFrom(doc as unknown as Record<string, unknown>) })
    .eq('id', doc.id).eq('updated_at', doc.updatedAt).select('updated_at').single();
  if (error) throw error;
  return { ...doc, updatedAt: data.updated_at };
}
export async function publishSeoPage(doc: SeoDocument) {
  const { client } = await requireBlogEditorUser();
  const { data, error } = await client.rpc('publish_seo_page', { target_page_id: doc.id, expected_updated_at: doc.updatedAt });
  if (error) throw error;
  return String(data);
}
export async function getAnalysisCache() { return await allRows('seo_analysis_cache') as unknown as CachedAnalysis[]; }
export async function saveAnalysisCache(cache: CachedAnalysis) {
  const { client } = await requireBlogEditorUser();
  const { error } = await client.from('seo_analysis_cache').upsert(cache);
  if (error) throw error;
}
export async function syncPageInventory() {
  const response = await fetch('/seo-inventory.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('Build the site to generate seo-inventory.json, then retry the inventory import.');
  const inventory = await response.json() as { generatedAt: string; pages: { path: string; title: string; html: string; locale: string; fields: Record<string, unknown> }[] };
  if (!Array.isArray(inventory.pages)) throw new Error('Invalid build inventory.');
  const { client } = await requireBlogEditorUser();
  // Import only absent pages. Existing draft fields are never replaced by a build.
  const existing = await allRows('seo_pages');
  for (const page of inventory.pages) {
    const current = existing.find(row => row.path === page.path);
    const payload = { path: page.path, title: page.title, html: page.html, locale: page.locale, source_fields: { ...fieldsFrom(page.fields), _capture: page.fields._capture }, inventory_at: inventory.generatedAt };
    const { error } = current
      ? await client.from('seo_pages').update(payload).eq('id', current.id).eq('updated_at', current.updated_at)
      : await client.from('seo_pages').insert({ ...payload, fields: fieldsFrom(page.fields) });
    if (error) throw error;
  }
  return inventory.pages.length;
}
export const findDuplicateDocuments = <T extends Pick<SeoDocument, "id" | "kind" | "title" | "focusKeyword">>(docs: T[], keyword: string, key?: string) => {
  const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  return keyword.trim() ? docs.filter(doc => documentKey(doc) !== key && normalize(doc.focusKeyword) === normalize(keyword)) : [];
};

export async function getSeoKeyphraseIndex(): Promise<Pick<SeoDocument,'id'|'kind'|'title'|'focusKeyword'>[]> {
  const { client } = await requireBlogEditorUser();
  const result: Pick<SeoDocument,'id'|'kind'|'title'|'focusKeyword'>[] = [];
  for (const table of ['blog_posts','seo_pages']) {
    for (let offset=0;;offset+=500) {
      const {data,error}=await client.from(table).select(table==='blog_posts'?'id,title,focus_keyword':'id,title,fields->focusKeyword').order('id').range(offset,offset+499);
      if(error)throw error;
      const rows=data as unknown as Record<string,unknown>[];
      result.push(...rows.map(row=>({id:String(row.id),kind:table==='blog_posts'?'post' as const:'page' as const,title:String(row.title),focusKeyword:String(row.focus_keyword||row.focusKeyword||'')})));
      if(rows.length<500)break;
    }
  }
  return result;
}

export async function saveRenderedCapture(doc: SeoDocument, captured: import('./capture').RenderedCapture) {
  if(doc.kind !== 'page') throw new Error('Rendered capture is for code-authored pages.');
  const {client}=await requireBlogEditorUser();
  const {data: current,error: readError}=await client.from('seo_pages').select('source_fields').eq('id',doc.id).eq('updated_at',doc.updatedAt).single();
  if(readError)throw new Error('The page changed. Reload before refreshing content.');
  const {data,error}=await client.from('seo_pages').update({html:captured.html,title:captured.title,
    source_fields:{...current.source_fields,_capture:captured.capture}})
    .eq('id',doc.id).eq('updated_at',doc.updatedAt).select('updated_at').single();
  if(error)throw error;
  return {...doc,html:captured.html,title:captured.title,capture:captured.capture,updatedAt:data.updated_at,
    publishedFields:doc.publishedFields?{...doc.publishedFields,html:captured.html,title:captured.title}:null};
}
