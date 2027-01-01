import { useSearchParams } from "react-router-dom";
import { roadTestAssessmentPromotionPolicy } from "@/data/roadTestAssessmentPromotionPolicy";
import { roadTestRentalPromotionPolicy } from "@/data/roadTestRentalPromotionPolicy";
import { NavigationLink } from "./NavigationLink";

/** Reuse the owner's maintained offer terms; never substitute catalogue prices. */
export default function PromotionDetails() {
  const [params] = useSearchParams();
  const topic = params.get("enquiry");
  const policy = topic === "mock-test-promotion" ? roadTestAssessmentPromotionPolicy : topic === "rental-promotion" ? roadTestRentalPromotionPolicy : null;
  if (!policy) return null;
  const details = policy.sections.filter(section => /Promotional Offer|Eligible Road Test Location|Assessment Location|Student Eligibility/.test(section.title));
  return <aside aria-label="Selected promotional offer" className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-5 text-slate-800">
    <h3 className="font-bold">{policy.label.replace(" — Terms & Conditions", "")}</h3>
    <p className="mt-2 text-sm">{policy.cardDescription}</p>
    <details className="mt-3 text-sm"><summary className="cursor-pointer py-2 font-semibold">Offer details and eligibility</summary>{details.map(section => <div key={section.title} className="mt-3"><h4 className="font-semibold">{section.title}</h4>{section.paragraphs?.map(text => <p key={text} className="mt-2">{text}</p>)}{section.bullets?.length ? <ul className="ml-5 mt-2 list-disc space-y-1">{section.bullets.map(text => <li key={text}>{text}</li>)}</ul> : null}</div>)}</details>
    <NavigationLink to={policy.href} className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline">Full offer terms and conditions</NavigationLink>
  </aside>;
}
