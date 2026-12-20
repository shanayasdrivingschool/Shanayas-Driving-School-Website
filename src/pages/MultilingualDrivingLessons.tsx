import { useEffect } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MultilingualContent from "@/components/MultilingualContent";
import LanguageEnquiryForm from "@/components/LanguageEnquiryForm";
import { captureLeadAttribution } from "@/lib/leadAttribution";
import { pushLandingCtaClick, pushLandingView } from "@/lib/analytics";

const context = { landingPageId: "multilingual-driving-lessons", sourcePage: "/multilingual-driving-lessons/", contentGroup: "language_support", funnel: "lesson_plan_request" };
export default function MultilingualDrivingLessons() {
  useEffect(() => { captureLeadAttribution(); pushLandingView(context); }, []);
  return <>
    <main className="bg-white text-slate-900 [overflow-wrap:anywhere]" onClickCapture={event => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-language-cta]");
      if (anchor) pushLandingCtaClick(context, "language_support", anchor.dataset.languageCta ?? "page");
    }}>
      <MultilingualContent header={<SiteHeader className="!h-[112px] md:!h-[136px]" />} form={<LanguageEnquiryForm />} />
    </main>
    <SiteFooter showLeadForm={false} />
  </>;
}
