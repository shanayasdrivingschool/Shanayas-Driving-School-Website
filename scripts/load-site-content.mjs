/* Loads the real page data out of src/ at build time, through Vite's SSR
 * pipeline, so the static generator never needs a second copy of it.
 *
 * Two things depend on this:
 *  - Blog post bodies live in blogPosts.tsx as ReactNode, so they only exist
 *    once React runs. Crawlers that don't execute JS (most AI crawlers) would
 *    otherwise see the generic #seo-fallback boilerplate instead of the article.
 *  - The generator duplicates titles, descriptions and FAQs that already live
 *    in src/. Loading the originals lets it assert the two agree.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { createServer, loadEnv } from "vite";
import { loadPublishedBlogs } from "./load-published-blogs.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const buildEnv = { ...process.env, ...loadEnv(process.env.NODE_ENV ?? "production", projectRoot, "") };

export const loadSiteContent = async () => {
  /* configFile: false skips vite.config.ts on purpose — the app config pulls in
     the SWC React plugin and the dev tagger, neither of which this needs. The
     alias and JSX settings below are the only parts src/ depends on here. */
  const server = await createServer({
    configFile: false,
    root: projectRoot,
    // This SSR-only server reads data modules; do not scan browser entry points.
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, hmr: false },
    appType: "custom",
    logLevel: "error",
    resolve: { alias: { "@": path.join(projectRoot, "src") } },
    esbuild: { jsx: "automatic" },
  });

  try {
    const [
      { activeBlogPosts },
      { seoLandingPages },
      { courseCatalog },
      { packageCatalog },
      { optionalExtras },
      { courseModulesById },
      knowledgeTestGuide,
      { publishedAuthors, resolveAuthor },
      authorSchema,
      { articlesReviewedBy, articlesWrittenBy },
      faqData,
      { faqAnswerToPlainText, parseFaqAnswer },
      { sitePolicies },
      beginnerLanding,
      { paidLandingPages },
      knowledgeTestPractice,
    ] = await Promise.all([
      server.ssrLoadModule("/src/data/blogPosts.tsx"),
      server.ssrLoadModule("/src/data/seoLandingPages.ts"),
      server.ssrLoadModule("/src/data/courseCatalog.ts"),
      server.ssrLoadModule("/src/data/packageCatalog.ts"),
      server.ssrLoadModule("/src/data/optionalExtras.ts"),
      server.ssrLoadModule("/src/data/courseModules.ts"),
      server.ssrLoadModule("/src/data/knowledgeTestGuide.ts"),
      server.ssrLoadModule("/src/data/authors.ts"),
      server.ssrLoadModule("/src/lib/authorSchema.ts"),
      server.ssrLoadModule("/src/lib/authorCredits.ts"),
      server.ssrLoadModule("/src/data/siteFaqs.ts"),
      server.ssrLoadModule("/src/lib/faqAnswer.ts"),
      server.ssrLoadModule("/src/data/policies.ts"),
      server.ssrLoadModule("/src/data/beginnerCourseLanding.ts"),
      server.ssrLoadModule("/src/data/paidLandingPages.ts"),
      server.ssrLoadModule("/src/data/knowledgeTestPractice.ts"),
    ]);

    const { homeSeo, buildHomePageSchema } = await server.ssrLoadModule("/src/data/homeSeo.ts");
    const homePageSchema = buildHomePageSchema();
    const { multilingualPage } = await server.ssrLoadModule("/src/data/multilingualPage.ts");
    const { default: MultilingualContent } = await server.ssrLoadModule("/src/components/MultilingualContent.tsx");
    const multilingualHtml = renderToStaticMarkup(createElement(MultilingualContent));
    const { languageLessonPages } = await server.ssrLoadModule("/src/data/languageLessonPages.ts");
    const { default: LanguageLessonContent } = await server.ssrLoadModule("/src/components/LanguageLessonContent.tsx");
    const { nativeLanguagePages } = await server.ssrLoadModule("/src/data/nativeLanguagePages.ts");
    const { lessonLanguages, languageAlternates } = await server.ssrLoadModule("/src/data/lessonLanguages.ts");
    const { default: NativeLanguageContent } = await server.ssrLoadModule("/src/components/NativeLanguageContent.tsx");
    const nativeLanguageHtml = Object.fromEntries(nativeLanguagePages.map(page => [page.path, renderToStaticMarkup(createElement(NativeLanguageContent, { page }))]));
    const languageLessonHtml = Object.fromEntries(languageLessonPages.map(page => [page.path, renderToStaticMarkup(createElement(LanguageLessonContent, { page }))]));
    const { partnershipsPage } = await server.ssrLoadModule("/src/data/partnershipsPage.ts");
    const { default: PartnershipsContent } = await server.ssrLoadModule("/src/components/PartnershipsContent.tsx");
    const partnershipsHtml = renderToStaticMarkup(createElement(PartnershipsContent));
    const { eraCourseContent } = await server.ssrLoadModule("/src/data/eraCourseContent.ts");
    const { default: EraCourseContent } = await server.ssrLoadModule("/src/components/EraCourseContent.tsx");
    const eraHtml = renderToStaticMarkup(createElement(EraCourseContent));
    const { roadTestAssessment } = await server.ssrLoadModule("/src/data/roadTestAssessment.ts");
    const { freeTrialPage } = await server.ssrLoadModule("/src/data/freeTrialPage.ts");
    const branchData = await server.ssrLoadModule("/src/data/branchLocations.ts");
    const { pageBookingHref, contextualContentHref } = await server.ssrLoadModule("/src/lib/bookingNavigation.ts");
    const renderedCodePosts = activeBlogPosts.map((post) => [
      post.slug,
      {
        html: renderToStaticMarkup(
          createElement(StaticRouter, { location: `/blog/${post.slug}` }, post.content),
        ),
        title: post.title,
        seoTitle: post.seoTitle,
        canonicalPath: post.canonicalPath,
        description: post.description,
        author: post.author,
        authorId: post.authorId,
        reviewedById: post.reviewedById,
        date: post.date,
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        readTime: post.readTime,
        category: post.category,
        faqs: post.faqs,
        heroImage: post.heroImage,
        heroImageAlt: post.heroImageAlt,
        relatedSlugs: post.relatedSlugs ?? [],
        robots: post.robots ?? "index, follow",
        schemaType: post.schemaType ?? "BlogPosting",
      },
    ]);
    const publishedCmsPosts = await loadPublishedBlogs(buildEnv);
    const mergedBlogPosts = new Map(renderedCodePosts);
    publishedCmsPosts.forEach((post) => {
      const current = mergedBlogPosts.get(post.slug);
      if (!current || post.dateModified >= current.dateModified) mergedBlogPosts.set(post.slug, post);
    });

    return {
      /* Named content authors, plus the schema builders src/ uses for them, so
         the crawler HTML emits the same Person graph React does rather than a
         second hand-written copy. */
      homeSeo, homePageSchema,
      multilingualPage,
      multilingualHtml,
      languageLessonPages: languageLessonPages.map(page => ({ ...page, alternates: languageAlternates(lessonLanguages.find(language => language.slug === page.slug)) })),
      nativeLanguagePages,
      nativeLanguageHtml,
      languageLessonHtml,
      partnershipsPage,
      partnershipsHtml,
      eraCourseContent,
      eraHtml,
      branchData,
      freeTrialPage,
      roadTestAssessment,
      authors: publishedAuthors,
      resolveAuthor,
      authorSchema,
      articlesWrittenBy,
      articlesReviewedBy,
      /* The /faq hub renders from this data alone — the generator holds no copy
         of the questions. parseFaqAnswer keeps the inline citations as real
         <a href> links in the crawler HTML; faqAnswerToPlainText strips them
         back out for FAQPage schema. */
      siteFaqs: {
        seo: faqData.faqPageSeo,
        categories: faqData.faqCategories,
        faqs: faqData.siteFaqs,
        relatedLinks: faqData.faqRelatedLinks,
        lastReviewed: faqData.FAQ_LAST_REVIEWED,
        parseAnswer: parseFaqAnswer,
        answerToPlainText: faqAnswerToPlainText,
      },
      /* Policy pages are ordinary React routes with no pre-rendered HTML and no
         sitemap entry, so a crawler never saw them. The FAQ now links two of
         them, so they get the same treatment as every other route. */
      /* The beginner landing page is a bespoke React route, so its FAQs would
         otherwise have no crawler HTML and no FAQPage schema. */
      beginnerLanding: {
        faqs: beginnerLanding.faqs,
        sellingPoints: beginnerLanding.sellingPoints,
        courseFacts: beginnerLanding.courseFacts,
        reviews: beginnerLanding.reviews,
      },
      paidLandingPages: new Map(
        paidLandingPages.map((page) => [
          page.path,
          {
            ...page,
            aliases: page.aliases ?? [],
          },
        ]),
      ),
      policies: sitePolicies,
      knowledgeTestGuide: {
        faqs: knowledgeTestGuide.knowledgeTestGuideFaqs,
        publishedIso: knowledgeTestGuide.KNOWLEDGE_TEST_GUIDE_PUBLISHED_ISO,
        modifiedIso: knowledgeTestGuide.KNOWLEDGE_TEST_GUIDE_MODIFIED_ISO,
        reviewedIso: knowledgeTestGuide.KNOWLEDGE_TEST_GUIDE_REVIEWED_ISO,
        authorId: knowledgeTestGuide.KNOWLEDGE_TEST_GUIDE_AUTHOR_ID,
        reviewerId: knowledgeTestGuide.KNOWLEDGE_TEST_GUIDE_REVIEWER_ID,
      },
      knowledgeTestPractice: {
        title: knowledgeTestPractice.KNOWLEDGE_TEST_PRACTICE_TITLE,
        description: knowledgeTestPractice.KNOWLEDGE_TEST_PRACTICE_DESCRIPTION,
        h1: knowledgeTestPractice.KNOWLEDGE_TEST_PRACTICE_H1,
        hero: knowledgeTestPractice.KNOWLEDGE_TEST_PRACTICE_HERO,
        reasons: knowledgeTestPractice.knowledgeTestPracticeReasons,
        faqs: knowledgeTestPractice.knowledgeTestPracticeFaqs,
        closing: knowledgeTestPractice.KNOWLEDGE_TEST_PRACTICE_CLOSING,
      },
      blogPosts: mergedBlogPosts,
      landingPages: new Map(
        seoLandingPages.map((page) => [
          `${page.path}/`,
          {
            title: page.title,
            description: page.metaDescription,
            faqs: page.faqs ?? [],
            h1: page.h1,
            introTitle: page.introTitle,
            serviceAreaNote: page.serviceAreaNote,
            benefitsTitle: page.benefitsTitle,
            benefits: page.benefits ?? [],
            lessonStepsTitle: page.lessonStepsTitle,
            lessonSteps: page.lessonSteps ?? [],
            booking: page.booking ? { ...page.booking, ctaHref: pageBookingHref(page.id, page.booking.ctaHref).replace(/^\?/, "/contact?") } : undefined,
            bookingSource: page.bookingSource,
            heroDescription: page.heroDescription,
            heroImage: page.heroImage,
            intro: page.intro ?? [],
            sections: (page.sections ?? []).map(section => ({ ...section, source: section.source ? { ...section.source, href: contextualContentHref(section.source.href, page.id).replace(/^\?/, "/contact?") } : undefined })),
            serviceAreaTitle: page.serviceAreaTitle,
            serviceAreas: page.serviceAreas ?? [],
            testimonial: page.testimonial,
            relatedLinksTitle: page.relatedLinksTitle,
            relatedLinks: page.relatedLinks ?? [],
            lastReviewed: page.lastReviewed,
            editorialNote: page.editorialNote,
            officialSources: page.officialSources ?? [],
            pricingOffer: page.pricingOffer,
          },
        ]),
      ),
      products: new Map([
        ...courseCatalog.map((course) => [
          `/courses/${course.id}/`,
          {
            h1: course.title,
            description: course.description,
            meta: [course.level, course.deliveryFormat, course.duration].filter(Boolean),
            detail: course.detail,
            bulletsTitle: "What this course covers",
            bullets: course.highlights ?? [],
            outlineSections: courseModulesById[course.id] ?? [],
          },
        ]),
        ...packageCatalog.map((item) => [
          `/packages/${item.id}/`,
          {
            h1: item.title,
            description: item.heroDescription || item.description,
            meta: [],
            paragraphs: item.overview ?? [],
            bulletsTitle: "What you get",
            bullets: item.outcomes ?? [],
            outlineSections: item.outlineSections ?? [],
          },
        ]),
        ...optionalExtras.map((extra) => [
          `/extras/${extra.id}/`,
          {
            h1: extra.title,
            description: extra.description,
            meta: [],
            detail: extra.detail,
            bulletsTitle: "Details",
            bullets: extra.highlights ?? [],
            outlineSections: extra.outlineSections ?? [],
          },
        ]),
      ]),
    };
  } finally {
    await server.close();
  }
};
