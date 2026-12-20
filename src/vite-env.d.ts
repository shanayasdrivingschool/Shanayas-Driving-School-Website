/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_CAPTCHA_PROVIDER?: "turnstile" | "recaptcha";
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  readonly VITE_RECAPTCHA_SITE_KEY?: string;
  readonly VITE_GA_MEASUREMENT_ID?: string;
  readonly VITE_META_PIXEL_ID?: string;
  readonly VITE_META_LEAD_EVENTS_ENABLED?: string;
  readonly VITE_X_PROFILE_URL?: string;
  readonly VITE_LINKEDIN_PROFILE_URL?: string;
  readonly VITE_YOUTUBE_CHANNEL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Generated from the same article source during Vite builds and development.
declare module "virtual:home-blog-summaries" {
  export const homeBlogSummaries: Pick<import("./data/blogPosts").BlogPostData,
    "slug" | "title" | "description" | "heroImage" | "heroImageAlt" | "heroImageSrcSet">[];
}

declare module "virtual:site-summaries" {
  type Policy = import("./data/policies").SitePolicy;
  type Landing = import("./data/seoLandingPages").SeoLandingPage;
  type Paid = import("./data/paidLandingPages").PaidLandingPageConfig;
  type Branch = import("./data/branchLocations").BranchLocation;
  export const policyLinks: { id: string; label: string; href: string }[];
  export const sitePolicies: Pick<Policy, "id" | "label" | "cardDescription" | "status">[];
  export const seoLandingPagesByPath: Record<string, Pick<Landing, "title" | "metaDescription" | "heroImage" | "path" | "faqs" | "pricingOffer">>;
  export const paidLandingPagesByPath: Record<string, Pick<Paid, "id" | "seo" | "faqs"> & { hero: Pick<Paid["hero"], "imageAsset"> }>;
  export const paidLandingSeoVariants: Record<string, Record<string, { title: string; description: string; faqs: Paid["faqs"] }>>;
  export const branchLocations: Pick<Branch, "id" | "label" | "footerLabel" | "path" | "title" | "description" | "street" | "city" | "postalCode" | "mapUrl" | "faqs">[];
  export const branchGraphs: Record<string, { "@context": string; "@graph": Record<string, unknown>[] }>;
  export const BRAND_NAME: string, BRANCH_EMAIL: string, BRANCH_HOURS: string, BRANCH_PHONE: string, BRANCH_TEL: string;
  export const KNOWLEDGE_TEST_GUIDE_AUTHOR_ID: string, KNOWLEDGE_TEST_GUIDE_MODIFIED_ISO: string, KNOWLEDGE_TEST_GUIDE_PUBLISHED_ISO: string, KNOWLEDGE_TEST_GUIDE_REVIEWED_ISO: string, KNOWLEDGE_TEST_GUIDE_REVIEWER_ID: string;
  export const knowledgeTestGuideFaqs: typeof import("./data/knowledgeTestGuide").knowledgeTestGuideFaqs;
  export const KNOWLEDGE_TEST_PRACTICE_DESCRIPTION: string, KNOWLEDGE_TEST_PRACTICE_TITLE: string;
  export const knowledgeTestPracticeFaqs: typeof import("./data/knowledgeTestPractice").knowledgeTestPracticeFaqs;
  export const faqPageSeo: typeof import("./data/siteFaqs").faqPageSeo;
  export const siteFaqs: { question: string; answer: string }[];
  export const freeTrialPage: Pick<typeof import("./data/freeTrialPage").freeTrialPage, "title" | "description" | "image" | "faqs">;
  export const roadTestAssessment: Pick<typeof import("./data/roadTestAssessment").roadTestAssessment, "title" | "description" | "image" | "faqs">;
  export const multilingualPage: Pick<typeof import("./data/multilingualPage").multilingualPage, "title" | "description" | "image" | "faqs">;
  export const languageLessonSeoByPath: Record<string, Pick<import("./data/languageLessonPages").LanguageLessonPage, "title" | "description" | "image" | "faqs" | "breadcrumbs"> & Partial<Pick<import("./data/nativeLanguagePages").NativeLanguagePage, "htmlLang" | "direction" | "ogLocale" | "alternates" | "imageAlt">>>;
  export const partnershipsPage: Pick<typeof import("./data/partnershipsPage").partnershipsPage, "title" | "description" | "image" | "faqs">;
  export const eraCourseContent: Pick<typeof import("./data/eraCourseContent").eraCourseContent, "seoTitle" | "description" | "faqs" | "heroImage">;
}
