import { renderBlogBlocksToHtml } from '@/lib/blogHtml';
import type { AdminBlogPostUpsertInput } from '@/lib/blogAdmin';
import { defaultSeoOptions, type SeoDocument, type SeoSettings, type SeoAnalysisInput } from './types';
import { measureSeoTitle } from '@/lib/seoAnalyzer.js';
import { MORPHOLOGY_VERSION } from './morphology.js';
export const documentKey = (doc: Pick<SeoDocument, 'kind' | 'id'>) => `${doc.kind}:${doc.id}`;
export const normaliseKeyphrase = (text: string) => text.normalize('NFKC').toLocaleLowerCase('en-CA').trim().replace(/\s+/g, ' ');
export const scoreRating = (score: number | null | undefined) => score == null || score < 0 ? 'unavailable' : score >= 80 ? 'good' : score >= 50 ? 'ok' : 'bad';
export const resolveTitle = (template: string, title: string, settings: SeoSettings) =>
  (template.trim() || settings.titleTemplate).replace(/%%(title|sep|sitename)%%/g, (_, key) => ({ title, sep: settings.separator, sitename: settings.siteName })[key]);
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export function blogAnalysisHtml(post: Pick<AdminBlogPostUpsertInput, 'title' | 'coverImageUrl' | 'coverImageAlt' | 'contentBlocks' | 'faqs' | 'relatedSlugs'>) {
  return `<h1>${escapeHtml(post.title)}</h1>` + (post.coverImageUrl ? `<img src="${escapeHtml(post.coverImageUrl)}" alt="${escapeHtml(post.coverImageAlt)}">` : '') +
    renderBlogBlocksToHtml(post.contentBlocks) + post.faqs.map(faq => `<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`).join('') +
    post.relatedSlugs.map(slug => `<a href="/blog/${escapeHtml(slug)}/">${escapeHtml(slug.replace(/-/g, ' '))}</a>`).join('');
}
// Keyphrases and analysis options are private editor settings, not public copy.
// A published-content audit uses saved settings against the published body/head.
export function auditFields(doc: SeoDocument, published = false) {
  return published && doc.publishedFields
    ? { ...doc.publishedFields, focusKeyword: doc.focusKeyword, seoOptions: doc.seoOptions }
    : doc;
}
export function analysisInput(doc: SeoDocument, settings: SeoSettings, docs: SeoDocument[], published = false): SeoAnalysisInput {
  const fields = auditFields(doc, published);
  const options = { ...defaultSeoOptions, ...fields.seoOptions };
  const keyword = normaliseKeyphrase(fields.focusKeyword);
  const keywordUsage = keyword ? docs.filter(other => {
    if (documentKey(other) === documentKey(doc)) return false;
    if (published && !other.publishedFields) return false;
    return normaliseKeyphrase(other.focusKeyword) === keyword;
  }).map(documentKey).sort() : [];
  const title = resolveTitle(fields.seoTitle, fields.title, settings);
  return { htmlContent: fields.html, keyword: fields.focusKeyword, synonyms: options.synonyms, title,
    description: fields.metaDescription, slug: fields.slug, locale: fields.locale, baseUrl: settings.siteUrl,
    permalink: new URL(doc.path, settings.siteUrl).href, titleWidth: measureSeoTitle(title), keywordUsage,
    cornerstone: options.cornerstone, inclusiveLanguage: options.inclusiveLanguage, relatedKeyphrases: options.relatedKeyphrases, keywordUsageKnown: true };
}
// This cache key is content identity, not a security primitive.
export function fingerprint(input: SeoAnalysisInput) {
  // Width is derived from the title and may round differently across renderers.
  // Content identity stays stable across browser and native Arial measurements.
  const content = { ...input }; delete content.titleWidth;
  const text = JSON.stringify({ cacheVersion: 2, engine: '3.7.0', stemming: MORPHOLOGY_VERSION, morphology: import.meta.env.VITE_YOAST_MORPHOLOGY_URL || '', input: content });
  let a = 2166136261, b = 5381;
  for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 16777619); b = Math.imul(b, 33) ^ text.charCodeAt(i); }
  return `${text.length}:${a >>> 0}:${b >>> 0}`;
}
export const editorUrl = (doc: Pick<SeoDocument, 'id' | 'kind'>) => doc.kind === 'post' ? `/seo/blogs?edit=${encodeURIComponent(doc.id)}` : `/admin/seo/pages/${doc.id}/edit`;
export function inboundLinks(docs: SeoDocument[], siteUrl: string) {
  const counts = new Map(docs.map(doc => [documentKey(doc), 0]));
  const pathKey = (path: string) => decodeURI(path).replace(/\/+$/, '') || '/';
  const targets = new Map(docs.filter(doc => doc.published).map(doc => [pathKey(doc.path), documentKey(doc)]));
  const origin = new URL(siteUrl).origin;
  for (const doc of docs) {
    if (!doc.publishedFields) continue;
    const html = new DOMParser().parseFromString(doc.publishedFields.html, 'text/html');
    const linked = new Set<string>();
    for (const link of Array.from(html.querySelectorAll('a[href]'))) {
      try {
        const url = new URL(link.getAttribute('href')!, new URL(doc.path, siteUrl));
        const key = url.origin === origin ? targets.get(pathKey(url.pathname)) : undefined;
        if (key && key !== documentKey(doc)) linked.add(key);
      } catch { /* Invalid links cannot contribute an inbound edge. */ }
    }
    linked.forEach(key => counts.set(key, counts.get(key)! + 1));
  }
  return counts;
}
