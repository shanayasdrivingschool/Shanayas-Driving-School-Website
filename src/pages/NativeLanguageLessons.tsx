import { useEffect } from "react";
import { useParams } from "react-router-dom";
import NativeLanguageContent from "@/components/NativeLanguageContent";
import LanguageEnquiryForm from "@/components/LanguageEnquiryForm";
import { nativeLanguagePages, type NativeLanguagePage } from "@/data/nativeLanguagePages";
import { instructorLanguages } from "@/data/lessonLanguages";
import { captureLeadAttribution } from "@/lib/leadAttribution";
import { pushLandingCtaClick, pushLandingView } from "@/lib/analytics";
import NotFound from "./NotFound";

function NativePage({ page }: { page: NativeLanguagePage }) {
  const id = page.path.replace(/^\/+|\/+$/g, "").replace(/\//g, "-");
  useEffect(() => {
    captureLeadAttribution();
    pushLandingView({ landingPageId: id, sourcePage: page.path, contentGroup: "language_support", funnel: "lesson_plan_request" });
  }, [id, page.path]);
  return <main onClickCapture={event => {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-language-cta]");
    if (anchor) pushLandingCtaClick({ landingPageId: id, sourcePage: page.path, contentGroup: "language_support", funnel: "lesson_plan_request" }, "language_support", anchor.dataset.languageCta ?? "native");
  }}><NativeLanguageContent page={page} form={<LanguageEnquiryForm defaultLanguage={page.native} sourcePage={page.path} copy={page.form} languageOptions={instructorLanguages.map(language => language.native)} />} /></main>;
}
export default function NativeLanguageLessons() {
  const { language, locale } = useParams<{ language: string; locale: string }>();
  const page = nativeLanguagePages.find(item => item.slug === language && item.locale.toLowerCase() === locale);
  return page ? <NativePage key={page.path} page={page} /> : <NotFound />;
}
