import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Phone, Star } from "lucide-react";
import { freeTrialPage as offer } from "@/data/freeTrialPage";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FreeTrialBooking from "@/components/FreeTrialBooking";
import FreeTrialReviews from "@/components/FreeTrialReviews";
import SiteCtaSection, { siteCtaPrimaryClassName } from "@/components/SiteCtaSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { branchLocations } from "@/data/branchLocations";
import "./FreeTrial.css";

export default function FreeTrial() {
  return (
    <main className="free-trial-page bg-white text-[#202121]">
      <section className="trial-opening">
        <img className="trial-opening-photo" src={offer.image} width="960" height="540" alt="" loading="eager" />
        <div className="trial-opening-shade" />
        <div className="trial-opening-shell">
          <SiteHeader tone="light" />
          <div className="trial-opening-grid">
            <div className="trial-opening-copy">
              <p className="trial-opening-eyebrow">Victoria &amp; the Westshore <a href="#trial-reviews" className="trial-review-shortcut" aria-label="Read selected five-star Google reviews"><span aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill="currentColor" />)}</span>Reviews</a></p>
              <h1>Your free trial lesson<br />is <span>waiting for you</span></h1>
              <p>Try a free 30–60 minute lesson. Duration depends on your instructor, circumstances and availability.</p>
              <a href="tel:+12505423673">Questions? Call 250-542-3673</a>
            </div>
            <FreeTrialBooking />
            <FreeTrialReviews />
          </div>
        </div>
        <svg className="trial-opening-wave" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path fill="#1d52a1" d="M0,40 A2400,2400 0 0,0 1440,40 L1440,200 L0,200 Z" /><path fill="#ffffff" d="M0,80 A2400,2400 0 0,0 1440,80 L1440,200 L0,200 Z" /></svg>
      </section>
      <section aria-label="Your free trial at a glance" className="trial-facts-section">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
          {[{ title: "A free first lesson", text: "No payment details to request" }, { title: "30–60 minutes", text: "Duration confirmed before your lesson" }, { title: "Victoria & the Westshore", text: "A local starting point" }].map(item => <div key={item.title} className="trial-fact"><h2>{item.title}</h2><p>{item.text}</p></div>)}
        </div>
      </section>
      <section className="trial-section trial-overview">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14">
          <div><p className="trial-kicker">Start with Shanaya’s</p><h2 className="mt-3 text-3xl font-bold leading-tight text-[#1d52a1] sm:text-4xl">{offer.overviewTitle}</h2><div className="mt-6 space-y-4 leading-relaxed text-slate-600">{offer.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><a href="#trial-form" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C91F24] px-7 py-3 font-bold text-white hover:bg-[#ac191f]">Book your free trial <ArrowRight strokeWidth={1.5} size={18} aria-hidden="true" /></a></div>
          <figure className="overflow-hidden rounded-2xl bg-[#F2F2F2] shadow-sm"><img src="/vehicles/school-car-street-960-b8406f077b.webp" width="960" height="720" loading="lazy" decoding="async" alt="Shanaya’s branded training car on a local street" className="aspect-[4/3] w-full object-cover" /><figcaption className="p-6"><p className="font-black text-[#1d52a1]">Get to know the school before your next step</p><p className="mt-2 text-sm leading-relaxed text-slate-600">{offer.duration}</p></figcaption></figure>
        </div>
      </section>
      <section className="trial-section trial-expectations bg-[#F2F2F2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="trial-kicker text-center">Your trial</p><h2 className="trial-section-title text-center text-[#1d52a1]">What to expect from your free lesson</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">The session’s focus is agreed with your instructor within the confirmed time. Here are the things you can discuss when arranging your trial.</p><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{offer.expectations.map((item, index) => <article key={item.title} className="trial-expectation"><span className="trial-item-number">{index + 1}</span><h3 className="mt-5 text-xl font-bold text-slate-900">{item.title}</h3><p className="mt-4 text-sm leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div>
      </section>
      <section className="trial-section trial-audience"><div className="mx-auto max-w-6xl px-4 sm:px-6"><h2 className="text-center text-3xl font-bold text-[#1d52a1] sm:text-4xl">A first step that fits where you are</h2><div className="mt-10 grid gap-8 md:grid-cols-3">{offer.audience.map(item => <article key={item.title} className="border-t-4 border-[#F5B13A] pt-5"><h3 className="text-xl font-bold text-slate-900">{item.title}</h3><p className="mt-3 leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div></section>
      <section className="trial-section trial-process bg-[#1d52a1] text-white"><div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="trial-kicker text-center text-[#F5B13A]">Three simple steps</p><h2 className="mt-3 text-center text-3xl font-bold sm:text-4xl">How to arrange your free trial</h2><ol className="mt-10 grid gap-8 md:grid-cols-3">{offer.steps.map((step, index) => <li key={step.title} className="trial-step"><span className="trial-step-number">{index + 1}</span><h3 className="mt-4 text-xl font-bold">{step.title}</h3><p className="mt-3 leading-relaxed text-blue-50">{step.text}</p></li>)}</ol></div></section>
      <section className="trial-section trial-booking-section bg-[#F2F2F2]" aria-labelledby="trial-booking-title">
        <div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="trial-kicker text-center">Before your trial</p><h2 id="trial-booking-title" className="trial-section-title text-center text-[#1d52a1]">Get ready for your first lesson</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">After you send your request, our team will contact you to confirm availability and the arrangements.</p>
        <div className="mt-8">
          <aside className="grid gap-6 md:grid-cols-2"><div className="rounded-2xl bg-[#1d52a1] p-7 text-white"><p className="trial-kicker text-[#F5B13A]">Your free trial</p><p className="mt-3 text-4xl font-black">30–60 minutes</p><p className="mt-4 leading-relaxed text-blue-50">{offer.duration}</p><p className="mt-5 border-t border-white/25 pt-5 text-sm leading-relaxed">No payment details are needed. Your preferred time remains a request until the team confirms it.</p></div><div className="rounded-2xl bg-white p-7"><h3 className="text-xl font-bold text-[#1d52a1]">Before you send your request</h3><ul className="mt-5 space-y-4">{offer.preparation.map(item => <li key={item} className="flex gap-3 text-sm leading-relaxed text-slate-600"><CheckCircle2 strokeWidth={1.5} className="mt-0.5 h-[18px] w-[18px] shrink-0 text-slate-600" aria-hidden="true" />{item}</li>)}</ul><a href="tel:+12505423673" className="mt-6 inline-flex items-center gap-2 font-bold text-[#1d52a1]"><Phone strokeWidth={1.5} size={18} aria-hidden="true" /> Questions? 250-542-3673</a></div></aside>

        </div></div>
      </section>
      <section className="trial-section trial-locations"><div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="text-center trial-kicker">Close to home</p><h2 className="mt-3 text-center text-3xl font-bold text-[#1d52a1] sm:text-4xl">Victoria &amp; Westshore pickup</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">Tell us your preferred pickup address and city. We’ll check availability and agree on a suitable meeting point before your trial.</p><div className="mt-9 grid gap-6 md:grid-cols-2">{branchLocations.map(branch => <article key={branch.id} className="trial-location"><h3 className="mt-4 text-xl font-bold text-[#1d52a1]">{branch.label}</h3><p className="mt-3 leading-relaxed text-slate-600">{branch.street}, {branch.city}, BC {branch.postalCode}</p><Link to={branch.path} className="mt-5 inline-flex items-center gap-2 font-bold text-[#1d52a1]">View campus details <ArrowRight strokeWidth={1.5} size={18} aria-hidden="true" /></Link></article>)}</div><p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-slate-600">If you continue with a course or package, you may choose up to two approved pickup/drop-off addresses in total. Changes need advance school approval. <Link to="/policies/student-service-and-road-test-policy" className="font-bold text-[#1d52a1] underline">Read the pickup policy.</Link></p></div></section>
      <section className="trial-section trial-faq bg-[#F2F2F2]"><div className="mx-auto max-w-4xl px-4 sm:px-6"><p className="trial-kicker text-center">FAQ</p><h2 className="trial-section-title text-center text-[#1d52a1]">Your free trial questions, answered</h2><Accordion type="single" collapsible className="mt-10 space-y-4">{offer.faqs.map((faq, index) => <AccordionItem key={faq.question} value={`trial-${index}`} className="trial-faq-item"><AccordionTrigger className="text-left font-bold text-slate-900 hover:no-underline">{faq.question}</AccordionTrigger><AccordionContent className="leading-relaxed text-slate-600">{faq.answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>
      <SiteCtaSection sectionClassName="trial-final-cta" blobClassName="hidden" eyebrow="Ready for your first step?" title={<>Start with a <span className="text-[#F5B13A]">free trial lesson</span></>} description="Meet your instructor and discuss a starting point that suits your experience. Send your preferred date, time and pickup address to get started." supportingCopy="30–60 minutes, depending on the instructor, circumstances and availability. Final arrangements confirmed by our team." actions={<><a href="#trial-form" className={siteCtaPrimaryClassName}>Book your free trial</a><a href="tel:+12505423673" className="inline-flex items-center justify-center rounded-full border-2 border-[#1d52a1] px-7 py-3 text-sm font-bold text-[#1d52a1]">Call 250-542-3673</a></>} />
      <SiteFooter />
    </main>
  );
}
