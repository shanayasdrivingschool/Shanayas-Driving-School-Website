export type RelatedKeyphrase = { id: string; keyword: string; synonyms: string };
export type SeoOptions = {
  guidanceType?: 'auto' | 'article' | 'service' | 'home' | 'profile' | 'utility';
  synonyms: string; relatedKeyphrases: RelatedKeyphrase[]; cornerstone: boolean;
  inclusiveLanguage: boolean; pageType: 'WebPage' | 'ItemPage' | 'FAQPage' | 'AboutPage' | 'ContactPage';
};
export const defaultSeoOptions: SeoOptions = { synonyms: '', relatedKeyphrases: [], cornerstone: false, inclusiveLanguage: false, pageType: 'WebPage' };
export type SeoSettings = {
  siteName: string; siteUrl: string; titleTemplate: string; separator: string;
  identityType: 'Organization' | 'Person'; identityName: string; logoUrl: string;
  socialProfiles: string[]; defaultOgImage: string;
};
export const defaultSeoSettings: SeoSettings = {
  siteName: "Shanaya's Driving School", siteUrl: 'https://www.shanayasdrivingschool.com',
  titleTemplate: '%%title%% %%sep%% %%sitename%%', separator: '|', identityType: 'Organization',
  identityName: "Shanaya's Driving School", logoUrl: '', socialProfiles: [], defaultOgImage: '',
};
export type SeoMark = { original: string; marked: string; fieldsToMark?: string[]; position?: { startOffset: number; endOffset: number } };
export type SeoResult = { id: string; score: number; rating: 'good' | 'ok' | 'bad' | 'unavailable'; text: string; marks: SeoMark[] };
export type SeoAnalysis = {
  seoScore: number | null; readabilityScore: number | null; inclusiveScore: number | null;
  seoResults: SeoResult[]; readabilityResults: SeoResult[]; inclusiveResults: SeoResult[];
  related: Record<string, { score: number | null; results: SeoResult[] }>;
  morphology: boolean; morphologySource: 'porter2' | 'custom';
  customMorphologyStatus: 'loaded' | 'unavailable' | 'invalid'; morphologyWarning: string;
  engineVersion: string; analyzedAt: string;
};
export type SeoAnalysisInput = {
  htmlContent: string; keyword: string; synonyms?: string; title: string; description: string;
  slug: string; locale?: string; baseUrl: string; permalink: string; titleWidth?: number;
  keywordUsage?: string[]; keywordUsageKnown?: boolean; cornerstone?: boolean; inclusiveLanguage?: boolean; relatedKeyphrases?: RelatedKeyphrase[];
};
export type SeoFields = {
  focusKeyword: string; seoTitle: string; metaDescription: string; slug: string; canonicalPath: string;
  robots: 'index, follow' | 'index, nofollow' | 'noindex, follow' | 'noindex, nofollow';
  ogTitle: string; ogDescription: string; ogImageUrl: string;
  schemaType: 'Article' | 'BlogPosting' | 'NewsArticle' | 'TechArticle'; seoOptions?: SeoOptions;
};
export type SeoDocument = SeoFields & {
  capture?: import('./capture').ContentCapture;
  id: string; kind: 'post' | 'page'; title: string; path: string; html: string; locale: string;
  updatedAt: string; published: boolean; publishedFields: (SeoFields & { html: string; title: string; locale: string }) | null;
};
export type CachedAnalysis = { document_key: string; scope: 'draft' | 'published'; fingerprint: string; result: SeoAnalysis };
