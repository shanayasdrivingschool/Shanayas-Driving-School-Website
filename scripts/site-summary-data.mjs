const pick = (object, keys) => Object.fromEntries(keys.filter(key => object[key] !== undefined).map(key => [key, object[key]]));

/** Project the real content into the fields used by global navigation and SEO. */
export async function loadSiteSummaries(server) {
  const load = name => server.ssrLoadModule(`/src/data/${name}.ts`);
  const [policies, landing, paid, variants, branches, guide, practice, faq, trial, assessment, era, partnerships, multilingual, languageLessons, nativeLessons, lessonLanguageData] = await Promise.all(
    ['policies','seoLandingPages','paidLandingPages','paidLandingVariants','branchLocations','knowledgeTestGuide','knowledgeTestPractice','siteFaqs','freeTrialPage','roadTestAssessment','eraCourseContent','partnershipsPage','multilingualPage','languageLessonPages','nativeLanguagePages','lessonLanguages'].map(load));
  const variantsByPage = {};
  for (const variant of variants.paidLandingVariants) {
    const base = paid.paidLandingPagesById[variant.pageId];
    const config = variants.applyPaidLandingVariant(base, variant);
    (variantsByPage[base.id] ??= {})[variant.id] = { title: config.seo.title, description: config.seo.description, faqs: config.faqs };
  }
  const simplePage = page => pick(page, ['title','description','image','faqs']);
  return {
    policyLinks: policies.policyLinks,
    sitePolicies: policies.sitePolicies.map(page => pick(page, ['id','label','cardDescription','status'])),
    seoLandingPagesByPath: Object.fromEntries(Object.entries(landing.seoLandingPagesByPath).map(([key,page]) => [key,pick(page,['title','metaDescription','heroImage','path','faqs','pricingOffer'])])),
    paidLandingPagesByPath: Object.fromEntries(Object.entries(paid.paidLandingPagesByPath).map(([key,page]) => [key,{id:page.id,seo:page.seo,hero:{imageAsset:page.hero.imageAsset},faqs:page.faqs}])),
    paidLandingSeoVariants: variantsByPage,
    branchLocations: branches.branchLocations.map(branch => pick(branch,['id','label','footerLabel','path','title','description','street','city','postalCode','mapUrl','faqs'])),
    branchGraphs: Object.fromEntries([['default',branches.buildBranchGraph()],...branches.branchLocations.map(branch => [branch.path.replace(/\/$/,''),branches.buildBranchGraph(branch.path)])]),
    ...pick(branches,['BRAND_NAME','BRANCH_EMAIL','BRANCH_HOURS','BRANCH_PHONE','BRANCH_TEL']),
    ...pick(guide,['KNOWLEDGE_TEST_GUIDE_AUTHOR_ID','KNOWLEDGE_TEST_GUIDE_MODIFIED_ISO','KNOWLEDGE_TEST_GUIDE_PUBLISHED_ISO','KNOWLEDGE_TEST_GUIDE_REVIEWED_ISO','KNOWLEDGE_TEST_GUIDE_REVIEWER_ID','knowledgeTestGuideFaqs']),
    ...pick(practice,['KNOWLEDGE_TEST_PRACTICE_DESCRIPTION','KNOWLEDGE_TEST_PRACTICE_TITLE','knowledgeTestPracticeFaqs']),
    faqPageSeo: faq.faqPageSeo,
    siteFaqs: faq.siteFaqs.map(item => pick(item,['question','answer'])),
    freeTrialPage: simplePage(trial.freeTrialPage),
    roadTestAssessment: simplePage(assessment.roadTestAssessment),
    partnershipsPage: simplePage(partnerships.partnershipsPage),
    multilingualPage: simplePage(multilingual.multilingualPage),
    languageLessonSeoByPath: Object.fromEntries([...languageLessons.languageLessonPages.map(page => ({ ...page, alternates: lessonLanguageData.languageAlternates(lessonLanguageData.lessonLanguages.find(language => language.slug === page.slug)) })), ...nativeLessons.nativeLanguagePages].map(page => [page.path.replace(/\/$/, ''), pick(page, ['title','description','image','faqs','breadcrumbs','htmlLang','direction','ogLocale','alternates','imageAlt'])])),
    eraCourseContent: pick(era.eraCourseContent,['seoTitle','description','faqs','heroImage']),
  };
}
