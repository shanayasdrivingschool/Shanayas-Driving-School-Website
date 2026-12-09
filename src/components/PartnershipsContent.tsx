import type { ReactNode } from "react";
import { ArrowRight, Building2, GraduationCap, HeartHandshake, MapPin, Phone } from "lucide-react";
import { partnershipsPage as page } from "@/data/partnershipsPage";

const wrap = "mx-auto max-w-6xl px-5 sm:px-8";
const heading = "text-3xl font-bold leading-tight tracking-tight text-[#1d52a1] sm:text-4xl";
const cta = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c91d23] px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#ac191f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]";
const icons = [Building2, GraduationCap, HeartHandshake];

export default function PartnershipsContent({ header, form }: { header?: ReactNode; form?: ReactNode }) {
  return <>
    <section className="relative overflow-hidden bg-[#122846] text-white">
      {header}
      <div className={`${wrap} grid gap-12 pb-16 pt-20 sm:pb-20 sm:pt-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14`}>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#ffcf72]">Local partnerships · Victoria &amp; the Westshore</p>
          <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{page.heading}</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-blue-50">{page.intro}</p>
          <a className={`${cta} mt-8`} href="#partnership-enquiry" data-cta-location="hero">Discuss a partnership <ArrowRight size={18} aria-hidden="true" /></a>
          <p className="mt-4 text-sm leading-6 text-blue-100">An introductory conversation. No proposal needed to get started.</p>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-white/15 bg-white/5">
          <img src="/vehicles/school-car-street-960-b8406f077b.webp" srcSet="/vehicles/school-car-street-480-3af06f4eb4.webp 480w, /vehicles/school-car-street-960-b8406f077b.webp 960w, /vehicles/school-car-street-1280-bfc3abb514.webp 1280w" sizes="(min-width: 1024px) 480px, (min-width: 640px) 80vw, 100vw" width="960" height="720" loading="eager" alt="Shanaya’s branded driving-school car on a local street." className="aspect-[4/3] w-full object-cover" />
          <figcaption className="px-6 py-5"><span className="flex items-center gap-2 font-semibold"><MapPin size={18} className="text-[#ffcf72]" aria-hidden="true" />A local school. A direct conversation.</span><p className="mt-2 text-sm leading-6 text-blue-100">With campuses in Langford and Victoria’s James Bay.</p></figcaption>
        </figure>
      </div>
    </section>

    <section className={`${wrap} py-16 sm:py-20`} aria-labelledby="partner-audience">
      <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]"><h2 id="partner-audience" className={heading}>A practical connection for your organisation.</h2><p className="text-lg leading-8 text-slate-600">Your people may be starting to drive, preparing for a test or returning to lessons. A partnership conversation helps us understand their needs and how your organisation wants to be involved.</p></div>
      <div className="mt-10 grid gap-7 md:grid-cols-3">{page.audiences.map((item, index) => { const Icon=icons[index];return <article key={item.title} className="border-t border-slate-200 pt-6"><Icon className="h-7 w-7 text-[#1d52a1]" strokeWidth={1.5} aria-hidden="true" /><h3 className="mt-5 text-xl font-bold text-slate-900">{item.title}</h3><p className="mt-3 text-base leading-7 text-slate-600">{item.text}</p></article>; })}</div>
    </section>

    <section className="bg-[#f3f6fa] py-16 sm:py-20" aria-labelledby="partner-opportunities"><div className={wrap}>
      <p className="text-sm font-bold uppercase tracking-widest text-[#1d52a1]">Ways we could work together</p><h2 id="partner-opportunities" className={`${heading} mt-3`}>Start with the opportunity that fits.</h2><p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">These are starting points for a conversation. We’ll discuss availability and agree on the details of any arrangement together.</p>
      <div className="mt-9 grid gap-5 md:grid-cols-3">{page.opportunities.map((item,index)=><article key={item.title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"><span className="text-sm font-bold text-[#1d52a1]">0{index+1}</span><h3 className="mt-5 text-2xl font-bold text-slate-900">{item.title}</h3><p className="mb-6 mt-4 flex-1 text-base leading-7 text-slate-600">{item.text}</p><a href="#partnership-enquiry" data-cta-location={`opportunity-${index+1}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-[#1d52a1] underline underline-offset-4">Discuss this option <ArrowRight size={16} aria-hidden="true" /></a></article>)}</div>
    </div></section>

    <section className={`${wrap} py-16 sm:py-20`} aria-labelledby="partner-process">
      <h2 id="partner-process" className={heading}>From an idea to a clear next step.</h2>
      <ol className="mt-10 grid gap-8 md:grid-cols-3">{page.steps.map((step,index)=><li key={step.title}><span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1d52a1] text-lg font-bold text-white" aria-hidden="true">{index+1}</span><h3 className="mt-5 text-xl font-bold text-slate-900">{step.title}</h3><p className="mt-3 text-base leading-7 text-slate-600">{step.text}</p></li>)}</ol>
    </section>

    <section id="partnership-enquiry" className="scroll-mt-28 bg-[#eff4fb] py-16 sm:py-20" aria-labelledby="partner-enquiry-title">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16`}>
        <div><p className="text-sm font-bold uppercase tracking-widest text-[#1d52a1]">Let’s talk</p><h2 id="partner-enquiry-title" className={`${heading} mt-3`}>Tell us what you have in mind.</h2><p className="mt-5 text-lg leading-8 text-slate-600">A few details help us start a useful conversation. Share who you represent and what you would like to explore.</p><div className="mt-8 border-t border-slate-300 pt-6"><h3 className="font-bold text-slate-900">Prefer to speak with us?</h3><a href="tel:+12505423673" className="mt-3 inline-flex min-h-11 items-center gap-2 text-lg font-bold text-[#1d52a1]"><Phone size={18} aria-hidden="true" />250-542-3673</a><a href="mailto:book@drivingschoolbc.ca" className="block break-words py-2 text-base text-[#1d52a1] underline underline-offset-4">book@drivingschoolbc.ca</a></div><p className="mt-8 text-sm leading-6 text-slate-600">Our team reviews enquiries individually. Any partnership, pricing or promotional terms are confirmed separately before an arrangement begins.</p></div>
        {form ?? <div><h3>Start the conversation</h3><p>Use the enquiry form to share your organisation name, organisation type, partnership interest, name and email. Phone and notes are optional. You can also call 250-542-3673 or email book@drivingschoolbc.ca.</p><a href="mailto:book@drivingschoolbc.ca">Email a partnership enquiry</a></div>}
      </div>
    </section>

    <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20" aria-labelledby="partner-faq">
      <h2 id="partner-faq" className={heading}>Before we start the conversation.</h2><div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">{page.faqs.map(faq=><details key={faq.question} className="py-2"><summary className="cursor-pointer py-4 text-lg font-semibold leading-7 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1d52a1]">{faq.question}</summary><p className="pb-5 text-base leading-7 text-slate-600">{faq.answer}</p></details>)}</div>
      <p className="mt-6 text-sm leading-7 text-slate-600">Related information: <a href="/policies/promotions-and-discounts/" className="text-[#1d52a1] underline underline-offset-4">Promotions &amp; Discounts Policy</a> · <a href="/affiliate/terms-and-conditions/" className="text-[#1d52a1] underline underline-offset-4">Ruley Rewards terms</a>.</p>
    </section>
    <section className="bg-[#122846] px-5 py-14 text-center text-white sm:py-16"><h2 className="text-3xl font-bold sm:text-4xl">A local connection starts here.</h2><p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-blue-100">Bring your organisation’s goals. We’ll explore the next step together.</p><a href="#partnership-enquiry" data-cta-location="closing" className={`${cta} mt-7`}>Discuss a partnership <ArrowRight size={18} aria-hidden="true" /></a></section>
  </>;
}
