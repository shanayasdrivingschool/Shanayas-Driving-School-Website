import { useEffect } from "react";
import { useParams } from "react-router-dom";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LanguageLessonContent from "@/components/LanguageLessonContent";
import LanguageEnquiryForm from "@/components/LanguageEnquiryForm";
import { languageLessonPages, type LanguageLessonPage } from "@/data/languageLessonPages";
import { captureLeadAttribution } from "@/lib/leadAttribution";
import { pushLandingCtaClick, pushLandingView } from "@/lib/analytics";
import NotFound from "./NotFound";

function LanguagePage({ page }: { page: LanguageLessonPage }) {
  const { slug, path } = page;
  useEffect(() => {
    captureLeadAttribution();
    pushLandingView({ landingPageId: `multilingual-driving-lessons-${slug}`, sourcePage: path, contentGroup: "language_support", funnel: "lesson_plan_request" });
  }, [slug, path]);
  return <><main className="bg-white text-slate-900 [overflow-wrap:anywhere]" onClickCapture={event => {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-language-cta]");
    if (anchor) pushLandingCtaClick({ landingPageId: `multilingual-driving-lessons-${slug}`, sourcePage: path, contentGroup: "language_support", funnel: "lesson_plan_request" }, "language_support", anchor.dataset.languageCta ?? "page");
  }}><LanguageLessonContent page={page} header={<SiteHeader className="!h-[112px] md:!h-[136px]" />} form={<LanguageEnquiryForm defaultLanguage={page.name} sourcePage={page.path} />} /></main><SiteFooter showLeadForm={false} /></>;
}

export default function LanguageDrivingLessons() {
  const { language } = useParams<{ language: string }>();
  const page = languageLessonPages.find(item => item.slug === language);
  return page ? <LanguagePage key={page.slug} page={page} /> : <NotFound />;
}
