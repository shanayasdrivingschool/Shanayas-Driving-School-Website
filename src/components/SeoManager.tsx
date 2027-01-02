import { breadcrumbPath, navigationBreadcrumbs } from "@/lib/navigationBreadcrumbs.js";
import { publishBreadcrumbs } from "@/lib/breadcrumbStore";
import { usePublishedSeoMetadata } from "@/lib/seo/usePublishedSeoMetadata";
import { homeSeo, buildHomePageSchema } from "@/data/homeSeo";
import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import type { BlogPostData } from "@/data/blogPosts";
import { resolveAuthor, type Author } from "@/data/authors";
import { buildAuthorReference, buildProfilePageJsonLd } from "@/lib/authorSchema";
import { branchByPath, buildBranchGraph } from "@/lib/branchSeoSummary";
import { courseCatalog } from "@/data/courseCatalog";
import { optionalExtras } from "@/data/optionalExtras";
import { packageCatalog } from "@/data/packageCatalog";
import type { SeoLandingPageFaq, SeoLandingPagePricingOffer } from "@/data/seoLandingPages";
import { faqAnswerToPlainText } from "@/lib/faqAnswer";
import {
  multilingualPage, languageLessonSeoByPath, partnershipsPage, eraCourseContent, roadTestAssessment, freeTrialPage,
  KNOWLEDGE_TEST_GUIDE_AUTHOR_ID, KNOWLEDGE_TEST_GUIDE_MODIFIED_ISO,
  KNOWLEDGE_TEST_GUIDE_PUBLISHED_ISO, KNOWLEDGE_TEST_GUIDE_REVIEWER_ID,
  knowledgeTestGuideFaqs, sitePolicies, paidLandingPagesByPath, paidLandingSeoVariants,
  seoLandingPagesByPath, faqPageSeo, siteFaqs,
  KNOWLEDGE_TEST_PRACTICE_DESCRIPTION, KNOWLEDGE_TEST_PRACTICE_TITLE, knowledgeTestPracticeFaqs,
} from "virtual:site-summaries";

const SITE_ORIGIN = "https://www.shanayasdrivingschool.com";
const SITE_NAME = "Shanaya's Driving School";

/* Titles are capped so they do not truncate in search results. The brand suffix
   costs 27 characters, which most page names cannot afford, so it is appended
   only when the finished title still fits. Keep MAX_TITLE_LENGTH in sync with
   the identical helper in scripts/generate-static-seo-pages.mjs. */
const MAX_TITLE_LENGTH = 50;
const withBrand = (core: string) => {
  const branded = `${core} | ${SITE_NAME}`;
  return branded.length <= MAX_TITLE_LENGTH ? branded : core;
};

const DEFAULT_TITLE = "Driving Lessons in Victoria & Langford, BC";
const DEFAULT_DESCRIPTION =
  "Class 5 and 7 driving lessons, road-test preparation, knowledge-test support, and confidence-building training in Langford, Victoria, and listed B.C. service areas.";
const DEFAULT_IMAGE_PATH = "/logos/For Social Media.jpg";

const courseRouteSeo: Record<string, Pick<SeoDetails, "title" | "description">> = {
  "advanced-driving-course": {
    title: "Advanced Driving Course Victoria & Langford",
    description:
      "Refine vehicle control, precision driving, traffic strategy, and road safety with advanced driving lessons in Victoria, BC. Enrol today.",
  },
  "beginner-driving-course": {
    title: "Beginner Driving Course Victoria & Langford",
    description:
      "Learn car control, traffic rules, road awareness, and safe driving habits with beginner lessons in Victoria, BC. Start driving with confidence.",
  },
  "confidence-booster-course": {
    title: "Confidence Driving Course Victoria & Langford",
    description:
      "Build confidence behind the wheel with guided driving practice in Victoria and Langford. Improve road comfort and skills with structured lessons. Book today.",
  },
  "defensive-driving-course": {
    title: "Defensive Driving Course Victoria & Langford",
    description:
      "Improve hazard awareness, risk management, and defensive driving skills in Victoria, BC. Build safer driving habits. Enrol in a course today.",
  },
  "knowledge-test-prep-course": {
    title: "ICBC Knowledge Test Prep Victoria & Langford",
    description:
      "Prepare for your ICBC knowledge test with road signs, traffic rules, and practice questions in Victoria and Langford. Build confidence and enrol today.",
  },
  "make-your-own-class": {
    title: "Custom Driving Lessons in Victoria & Langford",
    description:
      "Choose a custom driving lesson focused on your weak areas and goals in Victoria and Langford. Get personalised coaching. Book your lesson today.",
  },
  "mock-test-evaluation": {
    title: "Mock Road Test Evaluation in Victoria & Langford BC",
    description:
      "Prepare for your road test in Victoria and Langford with a realistic mock test, instructor feedback, and an improvement plan. Book your evaluation today.",
  },
  "new-to-canada": {
    title: "Driving Course for Newcomers to Canada",
    description:
      "New to Canada? Learn BC road rules, signs, and driving habits with practical lessons in Victoria and Langford. Book your course today.",
  },
  "parking-course": {
    title: "Parking Lessons in Victoria & Langford, BC",
    description:
      "Master parallel parking, stall parking, and low-speed control with parking lessons in Victoria and Langford. Build confidence. Book your lessons today.",
  },
  "refresher-driving-course": {
    title: "Refresher Driving Course Victoria & Langford",
    description:
      "Rebuild driving confidence and refresh core skills with refresher driving lessons in Victoria. Get back on the road safely. Book today.",
  },
  "seniors-driving-course": {
    title: eraCourseContent.seoTitle,
    description: eraCourseContent.description,
  },
  "winter-driving-course": {
    title: "Winter Driving Course in Victoria & Langford",
    description:
      "Learn snow driving, ice control, and low-visibility skills with a winter driving course in Victoria and Langford. Build confidence. Enrol today.",
  },
};

const optionalEnvUrl = (value: string | undefined) => {
  const trimmed = value?.trim();
  return trimmed || null;
};

const socialProfileUrls = [
  "https://www.facebook.com/drivingschoolvictoria",
  "https://www.instagram.com/drivingschoolvictoria",
  optionalEnvUrl(import.meta.env.VITE_X_PROFILE_URL),
  optionalEnvUrl(import.meta.env.VITE_LINKEDIN_PROFILE_URL),
  optionalEnvUrl(import.meta.env.VITE_YOUTUBE_CHANNEL_URL),
].filter((url): url is string => Boolean(url));

type SeoArticleDetails = {
  headline: string;
  datePublished: string;
  dateModified: string;
  section: string;
  /* Reference guides are Articles; blog posts are BlogPostings. */
  articleType?: "Article" | "BlogPosting" | "NewsArticle" | "TechArticle";
  /* Resolved named author and reviewer. Absent while a post has no published
     author, which leaves the organization as the author exactly as before. */
  author?: Author;
  reviewedBy?: Author;
  authorName?: string;
  reviewerName?: string;
};

type SeoBreadcrumb = {
  name: string;
  path: string;
};

type SeoDetails = {
  pageType?: string;
  knowledgeGraph?: Record<string, unknown>;
  htmlLang?: string;
  direction?: "ltr" | "rtl";
  ogLocale?: string;
  alternates?: { lang: string; path: string }[];
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  robots?: "index, nofollow" | "index, follow" | "noindex, follow" | "noindex, nofollow";
  faqs?: SeoLandingPageFaq[];
  article?: SeoArticleDetails;
  breadcrumbs?: SeoBreadcrumb[];
  /* Set on an author profile page, which is the ProfilePage for that Person. */
  author?: Author;
  pricingOffer?: SeoLandingPagePricingOffer;
};

type JsonLdObject = Record<string, unknown>;

const staticRouteSeo: Record<string, Omit<SeoDetails, "path">> = {
  "/parking-simulator": {
    title: "Parking Trainer | Shanaya’s Driving School",
    description: "Play two diagonal-parking levels with keyboard or touch controls in Shanaya’s Parking Trainer, a simplified browser game.",
    robots: "noindex, follow",
  },
  "/lp/road-test-assessment": { title: roadTestAssessment.title, description: roadTestAssessment.description, image: roadTestAssessment.image, faqs: [...roadTestAssessment.faqs], robots: "noindex, follow" },
  "/multilingual-driving-lessons": { title: multilingualPage.title, description: multilingualPage.description, image: multilingualPage.image, faqs: multilingualPage.faqs },
  "/partnerships": { title: partnershipsPage.title, description: partnershipsPage.description, image: partnershipsPage.image, faqs: partnershipsPage.faqs },
  "/free-trial": { title: freeTrialPage.title, description: freeTrialPage.description, image: freeTrialPage.image, faqs: [...freeTrialPage.faqs] },
  "/": {
    title: homeSeo.title,
    description: homeSeo.description,
  },
  "/courses": {
    title: "Driving Courses in Victoria & Langford, BC",
    description:
      "Explore driving courses in Victoria and Langford, BC, from beginner lessons to road test prep. View courses and book your lesson today.",
  },
  "/packages": {
    title: "Driving Lesson Packages in Greater Victoria",
    description:
      "Compare structured driving lesson packages for new drivers, road test preparation, confidence building, and flexible training plans.",
  },
  "/about": {
    title: "About Shanaya's Driving School, Victoria BC",
    description:
      "Learn about Shanaya's Driving School, its Langford Class 5 and 7 directory listing, supportive training approach, and student-first instruction.",
  },
  "/thank-you": {
    title: "Thank You | Shanaya’s Driving School",
    description: "Your driving assessment enquiry has been received. Choose a time for a callback or contact the school about your request.",
    robots: "noindex, follow",
  },
  "/book-callback": {
    title: "Book a Callback | Shanaya’s Driving School",
    description: "Choose an available date and time for a phone callback from Shanaya’s Driving School. Discuss lessons, prices and your next step.",
  },
  "/contact": {
    title: "Contact Shanaya's Driving School",
    description:
      "Contact Shanaya's Driving School to book driving lessons, ask about packages, or get help choosing the right training plan.",
  },
  "/apply": {
    title: "Book Driving Lessons | Shanaya's Driving School",
    description:
      "Start your driving lesson booking with Shanaya's Driving School and get matched with training that fits your goals and schedule.",
  },
  "/payment-plan-options": {
    title: "Driving Lesson Payment Plans in B.C.",
    description:
      "Explore installment options for eligible driving lesson packages with clear monthly payment choices and predictable scheduling.",
  },
  "/knowledge-test-guide": {
    title: "B.C. Class 7 Knowledge Test Guide",
    description:
      "Current Class 7 guide to ICBC's online and in-person B.C. knowledge test: eligibility, 50 questions, fees, study sources, ID and licence steps.",
    robots: "index, follow",
    type: "article",
    article: {
      articleType: "Article",
      headline: "B.C. Class 7 Knowledge Test: Online and In-Person Guide",
      datePublished: KNOWLEDGE_TEST_GUIDE_PUBLISHED_ISO,
      dateModified: KNOWLEDGE_TEST_GUIDE_MODIFIED_ISO,
      section: "Learner Licensing",
      author: resolveAuthor(KNOWLEDGE_TEST_GUIDE_AUTHOR_ID),
      reviewedBy: resolveAuthor(KNOWLEDGE_TEST_GUIDE_REVIEWER_ID),
    },
    faqs: knowledgeTestGuideFaqs,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Class 7 Knowledge Test Guide", path: "/knowledge-test-guide" },
    ],
  },
  "/knowledge-test-practice": {
    title: KNOWLEDGE_TEST_PRACTICE_TITLE,
    description: KNOWLEDGE_TEST_PRACTICE_DESCRIPTION,
    robots: "index, follow",
    faqs: knowledgeTestPracticeFaqs,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Class 5 and 7 Knowledge Test Practice", path: "/knowledge-test-practice" },
    ],
  },
  /* The FAQ hub is its own page rather than an SEO landing page, so its title,
     description and FAQPage schema come straight from src/data/siteFaqs.ts. The
     schema text needs the inline [label](href) citations stripped back out. */
  "/faq": {
    title: faqPageSeo.title,
    description: faqPageSeo.description,
    image: faqPageSeo.image,
    faqs: siteFaqs.map((faq) => ({
      question: faq.question,
      answer: faqAnswerToPlainText(faq.answer),
    })),
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "FAQ", path: "/faq" },
    ],
  },
  "/blog": {
    title: "Driving Tips & Road Test Resources",
    description:
      "Read practical driving tips, ICBC road test guidance, defensive driving advice, and newcomer resources for BC drivers.",
  },
  "/careers": {
    title: "Driving Instructor Careers in B.C.",
    description:
      "Explore instructor, support, and contractor opportunities with Shanaya's Driving School in British Columbia.",
  },
  "/affiliate/signup": {
    title: "Ruley Rewards Program | Shanaya's Driving School",
    description:
      "Join the Ruley Rewards referral program and track eligible referrals for Shanaya's Driving School.",
  },
  "/affiliate/terms-and-conditions": {
    title: "Ruley Rewards Program Terms | Shanaya's Driving School",
    description:
      "Review the referral program terms and conditions for Ruley Rewards participants.",
  },
  "/policies": {
    title: "Policies | Shanaya's Driving School",
    description:
      "Review Shanaya's Driving School policies for student safety, health and illness, student services, road tests, cancellations, privacy, payments, and website terms.",
    robots: "noindex, follow",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Policies", path: "/policies" },
    ],
  },
};

const noIndexPrefixes = [
  "/admin",
  "/seo",
  "/affiliate/dashboard",
  "/affiliate/login",
  "/careers/dashboard",
  "/cart",
  "/checkout",
  "/ref",
  "/search",
];

const normalizePath = (pathname: string) => {
  const withoutTrailingSlash = pathname.replace(/\/+$/, "");
  return withoutTrailingSlash || "/";
};

const decodePathSegment = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const toAbsoluteUrl = (value: string) => new URL(value, SITE_ORIGIN).toString();

const toCanonicalPath = (path: string) => /^https:\/\//i.test(path) || path === "/" || path.endsWith("/") ? path : `${path}/`;

const findMetaByName = (name: string) =>
  document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);

const findMetaByProperty = (property: string) =>
  document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);

const setMetaByName = (name: string, content: string) => {
  const element = findMetaByName(name) ?? document.createElement("meta");
  element.setAttribute("name", name);
  element.setAttribute("content", content);

  if (!element.parentElement) {
    document.head.appendChild(element);
  }
};

const setMetaByProperty = (property: string, content: string) => {
  const element = findMetaByProperty(property) ?? document.createElement("meta");
  element.setAttribute("property", property);
  element.setAttribute("content", content);

  if (!element.parentElement) {
    document.head.appendChild(element);
  }
};

const removeMetaByProperty = (property: string) => {
  findMetaByProperty(property)?.remove();
};

const setCanonical = (href: string) => {
  const element =
    document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.createElement("link");
  element.setAttribute("rel", "canonical");
  element.setAttribute("href", href);

  if (!element.parentElement) {
    document.head.appendChild(element);
  }
};

const setHreflangLinks = (href: string, alternates?: { lang: string; path: string }[]) => {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(element => element.remove());
  (alternates?.map(item => [item.lang, toAbsoluteUrl(toCanonicalPath(item.path))]) ?? [["en-ca", href], ["x-default", href]]).forEach(([hreflang, url]) => {
    const element =
      document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`) ??
      document.createElement("link");

    element.setAttribute("rel", "alternate");
    element.setAttribute("hreflang", hreflang);
    element.setAttribute("href", url);

    if (!element.parentElement) {
      document.head.appendChild(element);
    }
  });
};

const setJsonLd = (id: string, data: JsonLdObject | null) => {
  const existingElement = document.head.querySelector<HTMLScriptElement>(`script#${id}`);

  if (!data) {
    existingElement?.remove();
    return;
  }

  const element = existingElement ?? document.createElement("script");
  element.id = id;
  element.type = "application/ld+json";
  element.textContent = JSON.stringify(data);

  if (!element.parentElement) {
    document.head.appendChild(element);
  }
};

const buildFaqJsonLd = (faqs?: SeoLandingPageFaq[]): JsonLdObject | null => {
  if (!faqs?.length) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
};

const buildPricingServiceJsonLd = (
  offer: SeoLandingPagePricingOffer | undefined,
  canonicalUrl: string,
): JsonLdObject | null => {
  if (!offer) return null;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#driving-lessons`,
    name: "Driving lessons at Shanaya's Driving School",
    description:
      `A standard ${offer.lessonDurationMinutes}-minute lesson is $${offer.standardHourlyRate.toFixed(2)} ${offer.currency} plus GST. ` +
      `When the ${offer.discountPercent}% promotion is active and applies to an eligible booking, the rate is $${offer.promotionalHourlyRate.toFixed(2)} ${offer.currency} plus GST.`,
    url: canonicalUrl,
    serviceType: "Driving instruction",
    provider: { "@id": `${SITE_ORIGIN}/#organization` },
    areaServed: ["Victoria, BC", "Langford, BC", "Colwood, BC", "Sidney, BC"],
    termsOfService: toAbsoluteUrl(offer.policyHref),
    offers: {
      "@type": "AggregateOffer",
      url: canonicalUrl,
      priceCurrency: offer.currency,
      lowPrice: offer.promotionalHourlyRate.toFixed(2),
      highPrice: offer.standardHourlyRate.toFixed(2),
      offerCount: 2,
      description: `${offer.eligibilityNote} ${offer.taxTreatment}`,
    },
  };
};

/* BlogPosting schema for article routes. `publisher` points at the LocalBusiness
   node by @id, which is emitted on every page, so the two graphs stay linked. */
const buildArticleJsonLd = (
  seo: SeoDetails,
  canonicalUrl: string,
  imageUrl: string,
): JsonLdObject | null => {
  if (!seo.article) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": seo.article.articleType ?? "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    url: canonicalUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    headline: seo.article.headline,
    description: seo.description,
    image: imageUrl,
    datePublished: seo.article.datePublished,
    dateModified: seo.article.dateModified,
    articleSection: seo.article.section,
    inLanguage: "en-CA",
    /* A named person outranks the organization as an authorship signal, but only
       once a real author is published — otherwise the organization stays the
       accountable author rather than the article claiming a person wrote it. */
    author: seo.article.author
      ? buildAuthorReference(SITE_ORIGIN, seo.article.author)
      : seo.article.authorName && seo.article.authorName !== SITE_NAME
        ? { "@type": "Person", name: seo.article.authorName }
      : {
          "@type": "Organization",
          name: SITE_NAME,
          url: `${SITE_ORIGIN}/about/`,
        },
    ...(seo.article.reviewedBy
      ? { reviewedBy: buildAuthorReference(SITE_ORIGIN, seo.article.reviewedBy) }
      : seo.article.reviewerName
        ? { reviewedBy: { "@type": "Person", name: seo.article.reviewerName } }
      : {}),
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
  };
};

/* BreadcrumbList mirrors the visible breadcrumb trail on the page. Google only
   renders breadcrumb rich results when the markup matches what the user sees. */
const buildBreadcrumbJsonLd = (breadcrumbs?: SeoBreadcrumb[]): JsonLdObject | null => {
  if (!breadcrumbs?.length) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(breadcrumbPath(crumb.path)),
    })),
  };
};

const getSeoForPath = (rawPathname: string, blogPosts: BlogPostData[]): SeoDetails => {
  if (rawPathname.replace(/\/$/, "") === "/giftcard") return {
    title: "Your gift voucher | Shanaya’s Driving School", path: "/giftcard",
    description: "View your driving lesson gift credit or package and booking details.", robots: "noindex, nofollow",
  };
  const path = normalizePath(rawPathname);

  if (path.startsWith("/multilingual-driving-lessons/")) {
    const languagePage = languageLessonSeoByPath[path];
    return languagePage ? { ...languagePage, path } : { title: "Page not found", description: "Explore Shanaya’s available driving lesson languages.", path, robots: "noindex, nofollow" };
  }

  if (noIndexPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return {
      title: `${SITE_NAME}`,
      description: DEFAULT_DESCRIPTION,
      path,
      robots: "noindex, nofollow",
    };
  }

  const courseSlug = path.match(/^\/courses\/([^/]+)$/)?.[1];
  if (courseSlug) {
    const course = courseCatalog.find((item) => item.id === decodePathSegment(courseSlug));
    if (course) {
      const routeSeo = courseRouteSeo[course.id];
      return {
        title: routeSeo?.title ?? withBrand(`${course.title} in Victoria, BC`),
        description: routeSeo?.description ?? course.description,
        faqs: course.id === "seniors-driving-course" ? eraCourseContent.faqs : undefined,
        image: course.id === "seniors-driving-course" ? eraCourseContent.heroImage : undefined,
        path,
        robots:
          course.id === "road-test-prep-course" || course.id === "lesson-road-test-prep-course"
            ? "noindex, follow"
            : undefined,
      };
    }
  }

  const packageSlug = path.match(/^\/packages\/([^/]+)$/)?.[1];
  if (packageSlug) {
    const packageItem = packageCatalog.find((item) => item.id === decodePathSegment(packageSlug));
    if (packageItem) {
      return {
        title: withBrand(`${packageItem.title} Driving Package`),
        description: packageItem.description,
        path,
      };
    }
  }

  const extraSlug = path.match(/^\/extras\/([^/]+)$/)?.[1];
  if (extraSlug) {
    const extra = optionalExtras.find((item) => item.id === decodePathSegment(extraSlug));
    if (extra && typeof extra.price === "number") {
      return {
        title: withBrand(extra.title),
        description: extra.description,
        path,
      };
    }
  }

  const authorSlug = path.match(/^\/authors\/([^/]+)$/)?.[1];
  if (authorSlug) {
    const author = resolveAuthor(decodePathSegment(authorSlug));
    if (author) {
      return {
        title: withBrand(`${author.name}, ${author.jobTitle}`),
        description: author.summary,
        image: author.image,
        path,
        author,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: author.name, path: `${path}/` },
        ],
      };
    }
  }

  const blogSlug = path.match(/^\/blog\/([^/]+)$/)?.[1];
  if (blogSlug) {
    const post = blogPosts.find((item) => item.slug === decodePathSegment(blogSlug));
    if (post) {
      return {
        title: post.seoTitle ?? withBrand(post.title),
        pageType: post.pageType,
        knowledgeGraph: post.knowledgeGraph,
        ogTitle: post.ogTitle,
        ogDescription: post.ogDescription,
        ogImageUrl: post.ogImageUrl,
        description: post.description,
        image: post.heroImage,
        imageAlt: post.heroImageAlt,
        faqs: post.faqSchemaEnabled === false ? undefined : post.faqs,
        path,
        canonicalPath: post.canonicalPath,
        type: "article",
        /* Mirrors the visible Home / Blog / <article title> trail rendered by
           src/pages/BlogPost.tsx, and the same trail the static generator emits. */
        breadcrumbs: post.breadcrumbSchemaEnabled === false ? [] : [
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
          { name: post.title, path: `${path}/` },
        ],
        article: {
          articleType: post.schemaType,
          headline: post.title,
          datePublished: post.datePublished,
          dateModified: post.dateModified,
          section: post.category,
          author: resolveAuthor(post.authorId),
          reviewedBy: resolveAuthor(post.reviewedById),
          authorName: post.authorName,
          reviewerName: post.reviewerName,
        },
        robots: post.robots,
      };
    }
  }

  const policySlug = path.match(/^\/policies\/([^/]+)$/)?.[1];
  if (policySlug) {
    const policy = sitePolicies.find((item) => item.id === decodePathSegment(policySlug));
    if (policy) {
      return {
        title: withBrand(policy.label),
        description: policy.cardDescription,
        robots: policy.status === "proposed" ? "noindex, follow" : undefined,
        path,
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Policies", path: "/policies" },
          { name: policy.label, path },
        ],
      };
    }
  }

  const paidLandingPage = paidLandingPagesByPath[path];
  if (paidLandingPage) {
    return {
      title: paidLandingPage.seo.title,
      description: paidLandingPage.seo.description,
      image: paidLandingPage.hero.imageAsset,
      path,
      canonicalPath: paidLandingPage.seo.canonicalPath,
      robots: paidLandingPage.seo.noindex ? "noindex, follow" : undefined,
      faqs: paidLandingPage.faqs,
    };
  }

  const branch = branchByPath(path);
  if (branch) return { title: branch.title, description: branch.description, path: branch.path, faqs: branch.faqs,
    breadcrumbs: [{ name: "Home", path: "/" }, { name: branch.label, path: branch.path }] };
  if (path === "/driving-lessons-langford") return { title: "Langford Location | Shanaya's Driving School", description: "Visit our Langford Location in British Columbia, Canada.", path, canonicalPath: "/locations/langford/", robots: "noindex, follow" };
  const landingPage = seoLandingPagesByPath[path];
  if (landingPage) {
      return {
        title: landingPage.title,
        description: landingPage.metaDescription,
        image: landingPage.heroImage,
        path: landingPage.path,
        faqs: landingPage.faqs,
        pricingOffer: landingPage.pricingOffer,
      };
  }

  const staticSeo = staticRouteSeo[path];
  if (staticSeo) {
    return {
      ...staticSeo,
      path,
    };
  }

  return {
    title: withBrand("Page Not Found"),
    description: "The page you are looking for could not be found.",
    path,
    robots: "noindex, follow",
  };
};

const EMPTY_BLOG_POSTS: BlogPostData[] = [];

const SeoManager = ({ blogPosts = EMPTY_BLOG_POSTS }: { blogPosts?: BlogPostData[] }) => {
  const location = useLocation();
  const publishedOverride = usePublishedSeoMetadata(location.pathname);
  const originalSeo = useMemo(() => {
    const baseSeo = getSeoForPath(location.pathname, blogPosts);
    const base = paidLandingPagesByPath[location.pathname.replace(/\/$/, "")];
    if (!base) return baseSeo;
    const variantId = new URLSearchParams(location.search).get("variant");
    const variants = paidLandingSeoVariants[base.id];
    if (!variantId || !variants || !Object.prototype.hasOwnProperty.call(variants, variantId)) return baseSeo;
    return { ...baseSeo, ...variants[variantId] };
  }, [blogPosts, location.pathname, location.search]);

  const seo = useMemo(() => publishedOverride ? { ...originalSeo,
    title: publishedOverride.seoTitle || originalSeo.title,
    description: publishedOverride.metaDescription || originalSeo.description,
    canonicalPath: publishedOverride.canonicalPath || originalSeo.canonicalPath,
    robots: (publishedOverride.robots || originalSeo.robots) as SeoDetails["robots"],
    ogTitle: publishedOverride.ogTitle, ogDescription: publishedOverride.ogDescription, ogImageUrl: publishedOverride.ogImageUrl,
  } : originalSeo, [originalSeo, publishedOverride]);

  useEffect(() => {
    const canonicalUrl = toAbsoluteUrl(toCanonicalPath(seo.canonicalPath ?? seo.path));
    const imageUrl = toAbsoluteUrl(seo.image ?? DEFAULT_IMAGE_PATH);
    const isCanonicalPage = !seo.canonicalPath || toAbsoluteUrl(toCanonicalPath(seo.canonicalPath)) === toAbsoluteUrl(toCanonicalPath(seo.path));

    setJsonLd("seo-studio-schema", (publishedOverride || seo.pageType || seo.knowledgeGraph) ? {
      "@context": "https://schema.org", "@graph": [
        { "@type": publishedOverride?.pageType || seo.pageType || "WebPage", "@id": `${canonicalUrl}#webpage`, url: canonicalUrl, name: seo.title, description: seo.description },
        ...((publishedOverride?.knowledgeGraph || seo.knowledgeGraph) ? [{ "@id": `${SITE_ORIGIN}/#seo-identity`, ...(publishedOverride?.knowledgeGraph || seo.knowledgeGraph) }] : []),
      ],
    } : null);
    document.title = seo.title;
    setCanonical(canonicalUrl);
    setHreflangLinks(canonicalUrl, seo.alternates);
    document.documentElement.lang = seo.htmlLang ?? "en-CA";
    document.documentElement.dir = seo.direction ?? "ltr";
    setMetaByName("description", seo.description);
    setMetaByName("robots", seo.robots ?? "index, follow, max-image-preview:large");
    setMetaByName("author", SITE_NAME);

    setMetaByProperty("og:type", seo.type ?? "website");
    setMetaByProperty("og:locale", seo.ogLocale ?? "en_CA");
    setMetaByProperty("og:site_name", SITE_NAME);
    setMetaByProperty("og:url", canonicalUrl);
    setMetaByProperty("og:title", seo.ogTitle || seo.title);
    setMetaByProperty("og:description", seo.ogDescription || seo.description);
    setMetaByProperty("og:image", seo.ogImageUrl ? toAbsoluteUrl(seo.ogImageUrl) : imageUrl);
    setMetaByProperty("og:image:alt", seo.imageAlt ?? `${SITE_NAME} branded social preview`);

    if (seo.article && isCanonicalPage) {
      setMetaByProperty("article:published_time", seo.article.datePublished);
      setMetaByProperty("article:modified_time", seo.article.dateModified);
      setMetaByProperty("article:section", seo.article.section);
    } else {
      removeMetaByProperty("article:published_time");
      removeMetaByProperty("article:modified_time");
      removeMetaByProperty("article:section");
    }

    setMetaByName("twitter:card", "summary_large_image");
    setMetaByName("twitter:title", seo.ogTitle || seo.title);
    setMetaByName("twitter:description", seo.ogDescription || seo.description);
    setMetaByName("twitter:image", seo.ogImageUrl ? toAbsoluteUrl(seo.ogImageUrl) : imageUrl);
    setMetaByName("twitter:image:alt", seo.imageAlt ?? `${SITE_NAME} branded social preview`);

    setJsonLd("home-page-schema", seo.path === "/" ? buildHomePageSchema() : null);
    setJsonLd("local-business-schema", buildBranchGraph(seo.canonicalPath ?? seo.path, socialProfileUrls));
    setJsonLd("faq-schema", isCanonicalPage ? buildFaqJsonLd(seo.faqs) : null);
    setJsonLd(
      "pricing-service-schema",
      isCanonicalPage ? buildPricingServiceJsonLd(seo.pricingOffer, canonicalUrl) : null,
    );
    setJsonLd("article-schema", isCanonicalPage ? buildArticleJsonLd(seo, canonicalUrl, imageUrl) : null);
    setJsonLd(
      "profile-page-schema",
      seo.author
        ? buildProfilePageJsonLd(SITE_ORIGIN, seo.author, `${SITE_ORIGIN}/#organization`)
        : null,
    );
    const crumbs = navigationBreadcrumbs(seo.path, seo.title, seo.breadcrumbs);
    publishBreadcrumbs({ path: seo.path, crumbs });
    setJsonLd("breadcrumb-schema", isCanonicalPage ? buildBreadcrumbJsonLd(crumbs) : null);
  }, [seo, publishedOverride]);

  return null;
};

export default SeoManager;
