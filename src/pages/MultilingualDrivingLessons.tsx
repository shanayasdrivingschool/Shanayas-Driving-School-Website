import { useEffect, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MultilingualContent from "@/components/MultilingualContent";
import LanguageEnquiryForm from "@/components/LanguageEnquiryForm";
import { captureLeadAttribution } from "@/lib/leadAttribution";
import { pushLandingCtaClick, pushLandingView } from "@/lib/analytics";

const context = { landingPageId: "multilingual-driving-lessons", sourcePage: "/multilingual-driving-lessons/", contentGroup: "language_support", funnel: "lesson_plan_request" };
export default function MultilingualDrivingLessons() {
  const [language, setLanguage] = useState("");
  const [languageChoicesDisabled, setLanguageChoicesDisabled] = useState(false);
  const chooseLanguage = (value: string) => {
    if (languageChoicesDisabled) return;
    setLanguage(value);
    requestAnimationFrame(() => {
      const input = document.getElementById("language-language");
      if (!input) return;
      input.focus({ preventScroll: true });
      const bounds = input.getBoundingClientRect();
      if (bounds.top < 120 || bounds.bottom > window.innerHeight) {
        input.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    });
  };
  useEffect(() => { captureLeadAttribution(); pushLandingView(context); }, []);
  return <>
    <main className="bg-white text-slate-900 [overflow-wrap:anywhere]" onClickCapture={event => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-language-cta]");
      if (anchor) pushLandingCtaClick(context, "language_support", anchor.dataset.languageCta ?? "page");
    }}>
      <MultilingualContent header={<SiteHeader className="!h-[112px] md:!h-[136px]" />} form={<LanguageEnquiryForm language={language} onLanguageChange={setLanguage} onStatusChange={setLanguageChoicesDisabled} />} selectedLanguage={language} languageChoicesDisabled={languageChoicesDisabled} onLanguageSelect={chooseLanguage} />
    </main>
    <SiteFooter showLeadForm={false} />
  </>;
}
