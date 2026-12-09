import { useEffect } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PartnershipsContent from "@/components/PartnershipsContent";
import PartnershipEnquiryForm from "@/components/PartnershipEnquiryForm";
import { captureLeadAttribution } from "@/lib/leadAttribution";
import { pushLandingCtaClick, pushLandingView } from "@/lib/analytics";

const context = { landingPageId: "partnerships", sourcePage: "/partnerships", contentGroup: "partnerships", funnel: "partnership_enquiry" };
export default function Partnerships() {
  useEffect(() => { captureLeadAttribution();pushLandingView(context); }, []);
  return <>
    <main className="bg-white text-slate-900 [overflow-wrap:anywhere]" onClickCapture={event => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[data-cta-location]');
      if (anchor) pushLandingCtaClick(context, "discuss_partnership", anchor.dataset.ctaLocation ?? "page");
    }}><PartnershipsContent header={<SiteHeader />} form={<PartnershipEnquiryForm />} /></main>
    <SiteFooter />
  </>;
}
