import { describe, it, expect } from 'vitest';
import { buildGuidance, guidanceType } from './guidance';
import { suggestInternalLinks } from './linkSuggestions';
import { defaultSeoOptions, type SeoDocument, type SeoAnalysis } from './types';
function doc(id: string, title = 'Parking practice'): SeoDocument {
  const fields = { focusKeyword: title.toLowerCase(), seoTitle: title, metaDescription: 'Summary', slug: id, canonicalPath: '', robots: 'index, follow' as const, ogTitle: '', ogDescription: '', ogImageUrl: '', schemaType: 'Article' as const, seoOptions: defaultSeoOptions };
  const html = `<h1>${title}</h1><p>Reverse parking practice develops observation and steering skills.</p>`;
  return { ...fields, id, kind: 'page', title, html, path: `/${id}/`, locale: 'en_CA', updatedAt: '2026-12-31', published: true, publishedFields: { ...fields, html, title, locale: 'en_CA' } };
}
const result: SeoAnalysis = { seoScore: 45, readabilityScore: 80, seoResults: [{ id: 'textLength', score: 3, rating: 'bad', text: 'Text length: The text is short.', marks: [] }], readabilityResults: [], inclusiveResults: [], inclusiveScore: null, related: {}, morphology: true, morphologySource: 'porter2', customMorphologyStatus: 'unavailable', morphologyWarning: '', engineVersion: '3.7.0', analyzedAt: '2026-12-31' };
describe('contextual recommendations', () => {
  it('flags incomplete capture before body fixes, without changing the Yoast result', () => {
    const page = doc('example');
    const before = JSON.stringify(result);
    const items = buildGuidance(page, result);
    expect(items[0].id).toBe('capture-confidence');
    expect(items.find(item => item.id === 'textLength')?.priority).toBe('low');
    expect(JSON.stringify(result)).toBe(before);
  });
  it('treats author pages as profiles and does not pad them to article targets', () => {
    const page = { ...doc('author'), path: '/authors/person/', capture: { source: 'rendered' as const, capturedAt: '2026-12-31' } };
    expect(guidanceType(page)).toBe('profile');
    expect(buildGuidance(page, result)[0]).toMatchObject({ id: 'textLength', priority: 'low', evidence: expect.stringContaining('words'), action: expect.stringContaining('without padding') });
    expect(guidanceType({ ...page, seoOptions: { ...defaultSeoOptions, guidanceType: 'service' } })).toBe('service');
  });
  it('shows metadata evidence and sends its action to the matching field', () => {
    const page = { ...doc('article'), kind: 'post' as const, metaDescription: 'Old summary' };
    const items = buildGuidance(page, { ...result, seoResults: [{ id: 'metaDescriptionKeyword', rating: 'bad', score: 3, text: 'Keyphrase in meta description: Missing.', marks: [] }] });
    expect(items[0]).toMatchObject({ field: 'description', evidence: 'Old summary', priority: 'high' });
  });
  it('does not apply English advice to other languages or recommend changing the homepage slug', () => {
    expect(buildGuidance({ ...doc('fr'), kind: 'post', locale: 'fr_CA' }, result).map(item => item.id)).toEqual(['language']);
    const items = buildGuidance({ ...doc('home'), path: '/' }, { ...result, seoResults: [{ id: 'urlKeyword', score: 3, rating: 'bad', text: 'Keyphrase in slug: Missing.', marks: [] }] });
    expect(items.find(item => item.id === 'urlKeyword')).toMatchObject({ priority: 'low', action: expect.stringContaining('Keep the root URL') });
  });
});
describe('contextual internal links', () => {
  it('suggests relevant destinations and a source passage using stemmed topic matches', () => {
    const source = doc('source', 'Reversing and parking');
    const target = doc('target', 'Reverse parking');
    const suggestions = suggestInternalLinks(source, [source, target], 'https://example.com');
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0]).toMatchObject({ href: 'https://example.com/target/', anchor: 'Reverse parking', excerpt: expect.stringContaining('parking practice') });
  });
  it('excludes self, existing links, drafts, noindex, alternate canonicals and foreign-language destinations', () => {
    const source = doc('source'); source.html += '<a href="../linked/?q=1#part">Existing</a>';
    const linked = doc('linked'), draft = doc('draft'), noindex = doc('private'), alternate = doc('alternate'), foreign = doc('foreign'), good = doc('good');
    draft.publishedFields = null; draft.published = false;
    noindex.publishedFields!.robots = 'noindex, follow';
    alternate.publishedFields!.canonicalPath = '/somewhere-else/';
    foreign.publishedFields!.locale = 'fr_CA';
    expect(suggestInternalLinks(source, [source, linked, draft, noindex, alternate, foreign, good], 'https://example.com').map(link => link.key)).toEqual(['page:good']);
  });
  it('rejects date-only overlap and keywords scattered across unrelated passages', () => {
    const source = doc('pricing', 'Driving lesson pricing');
    source.html = '<p>Compare lesson pricing and payment options.</p><p>Information checked on October 19, 2026.</p><p>Parking practice is helpful.</p><p>Reverse safely.</p>';
    const date = doc('glp', 'Which rules apply before and after October 19, 2026?');
    date.publishedFields!.html = '<p>Licensing eligibility rules.</p>';
    const scattered = doc('parking', 'Reverse parking');
    expect(suggestInternalLinks(source, [source, date, scattered], 'https://example.com')).toEqual([]);
  });
  it('does not suggest unrelated cornerstone content and resolves target-relative canonicals correctly', () => {
    const source = doc('source'), unrelated = doc('unrelated', 'Motorcycle insurance');
    unrelated.publishedFields!.html = '<p>Motorcycle insurance coverage.</p>'; unrelated.seoOptions = { ...defaultSeoOptions, cornerstone: true };
    const related = doc('related'); related.publishedFields!.canonicalPath = './';
    expect(suggestInternalLinks(source, [source, unrelated, related], 'https://example.com').map(link => link.key)).toEqual(['page:related']);
  });
});
