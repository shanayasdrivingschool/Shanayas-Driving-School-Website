import type { ReactNode } from "react";
import { multilingualPage as page } from "@/data/multilingualPage";

const wrap = "mx-auto max-w-6xl px-5 sm:px-8";
const heading = "font-heading text-3xl font-bold leading-tight tracking-tight text-[#17354a] sm:text-4xl";
const cta = "inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#c3232b] px-7 py-3.5 font-bold text-white transition-colors hover:bg-[#a51b23] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]";
const Arrow = () => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
const Conversation = () => <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 5h20v14H12l-7 5V5Z" /><path d="M14 23h7l6 4V12M10 10h10m-10 4h7" /></svg>;

export default function MultilingualContent({ header, form }: { header?: ReactNode; form?: ReactNode }) {
  return <>
    <div className="bg-[#153454] text-white">{header}</div>
    <section className="overflow-hidden bg-[#f8f4ec] pb-12 pt-12 sm:pb-16 sm:pt-16 lg:py-20" aria-labelledby="language-title">
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-14`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#6c5146]">Multilingual driving lessons · Victoria &amp; Langford</p>
          <h1 id="language-title" className="mt-5 max-w-2xl font-heading text-[clamp(2.6rem,4.7vw,4.2rem)] font-bold leading-[1.06] tracking-[-.045em] text-[#17354a]">{page.heading}</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[#495d65]">{page.intro}</p>
          <div className="mt-8 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center">
            <a href="#language-enquiry" data-language-cta="hero-request" className={cta}>Request language support <Arrow /></a>
            <a href="tel:+12505423673" data-language-cta="hero-call" className="inline-flex min-h-12 items-center justify-center gap-2 font-bold text-[#17354a] underline decoration-[#b4b9b8] underline-offset-4">Call 250-542-3673</a>
          </div>
          <p className="mt-5 text-sm leading-6 text-[#586b72]">Tell us what helps you learn. We’ll talk through the options.</p>
        </div>
        <div className="relative pb-7 pl-4 sm:pl-7">
          <div aria-hidden="true" className="absolute bottom-0 left-0 right-7 top-7 rounded-[2rem] bg-[#dfb8a4]" />
          <figure className="relative overflow-hidden rounded-[2rem] bg-white">
            <img src={page.image} width="900" height="600" loading="eager" decoding="async" alt="A small group sharing a relaxed conversation." className="aspect-[5/4] w-full object-cover" />
            <figcaption className="flex items-start gap-4 bg-white px-6 py-6 sm:px-8">
              <span className="text-[#1d52a1]"><Conversation /></span>
              <div><p className="font-heading text-xl font-bold text-[#17354a]">Start with a conversation.</p><p className="mt-1 text-sm leading-6 text-slate-600">Your language. Your questions. Your next step.</p></div>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="language-options">
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div><h2 id="language-options" className={heading}>{page.languageHeading}</h2><ul className="mt-6 flex flex-wrap gap-2" aria-label="Lesson languages">{page.languages.map(language=><li key={language} className="rounded-full border border-[#c9d6d9] bg-[#edf2f3] px-4 py-2 text-sm font-semibold text-[#17354a]">{language}</li>)}</ul></div>
        <div><p className="text-lg leading-8 text-slate-600">{page.languageText}</p><a href="#language-enquiry" data-language-cta="language-options" className="mt-5 inline-flex min-h-11 items-center gap-3 font-bold text-[#1d52a1] underline underline-offset-4">Tell us your preferred language <Arrow /></a></div>
      </div>
      <div className="mt-12 grid gap-8 md:grid-cols-3">{page.benefits.map((item, index) => <article key={item.title} className="border-t border-[#d7dcd9] pt-6">
        <span className="font-heading text-sm font-bold text-[#836454]">0{index + 1}</span><h3 className="mt-4 font-heading text-xl font-bold text-[#17354a]">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.text}</p>
      </article>)}</div>
    </section>

    <section id="language-enquiry" className="scroll-mt-24 bg-[#edf2f3] py-14 sm:py-20" aria-labelledby="language-enquiry-title">
      <div className={`${wrap} grid items-start gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-14`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#1d52a1]">A comfortable place to start</p>
          <h2 id="language-enquiry-title" className={`${heading} mt-4`}>Let’s make your first conversation an easy one.</h2>
          <ol className="mt-9 space-y-7">{page.steps.map((step,index)=><li key={step.title} className="flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b6c7cc] font-bold text-[#1d52a1]" aria-hidden="true">{index+1}</span><div><h3 className="font-bold text-[#17354a]">{step.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p></div></li>)}</ol>
          <div className="mt-10 border-t border-[#c8d4d7] pt-7"><p className="font-bold text-[#17354a]">Prefer to call or email?</p><a href="tel:+12505423673" data-language-cta="enquiry-call" className="mt-2 inline-flex min-h-11 items-center text-xl font-bold text-[#1d52a1]">250-542-3673</a><a href="mailto:book@drivingschoolbc.ca" className="block break-words py-2 text-[#1d52a1] underline underline-offset-4">book@drivingschoolbc.ca</a></div>
        </div>
        {form ?? <div className="rounded-3xl bg-white p-8"><h3 className="text-2xl font-bold">Request language support</h3><p className="mt-4 leading-7">Share your preferred language, name and phone number with us. Your city, email and learning preferences are helpful too. We’ll confirm available support before booking.</p><p className="mt-4"><a href="tel:+12505423673">Call 250-542-3673</a> or <a href="mailto:book@drivingschoolbc.ca">email book@drivingschoolbc.ca</a> to make your request.</p></div>}
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="language-local">
      <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#153454] text-white md:grid-cols-2 md:gap-0">
        <img src="/vehicles/school-car-street-480-3af06f4eb4.webp" width="480" height="360" loading="lazy" decoding="async" alt="Shanaya’s branded driving-school car on a local street." className="h-full max-h-80 w-full object-cover" />
        <div className="px-7 pb-9 md:py-9 lg:px-10"><p className="text-xs font-bold uppercase tracking-widest text-[#e9c5af]">Your local driving school</p><h2 id="language-local" className="mt-4 font-heading text-3xl font-bold leading-tight">Lessons in Victoria and Langford.</h2><p className="mt-4 leading-7 text-blue-50">Tell us your neighbourhood and preferred times so we can discuss a suitable lesson and meeting point.</p><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2"><a href="/locations/langford/" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">Langford location</a><a href="/locations/victoria-james-bay/" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">Victoria location</a></div></div>
      </div>
    </section>

    <section className={`${wrap} pb-16 sm:pb-24`} aria-labelledby="language-questions">
      <div className="grid gap-8 lg:grid-cols-[.65fr_1.35fr] lg:gap-16"><div><h2 id="language-questions" className={heading}>A few things you may be wondering.</h2><p className="mt-5 leading-7 text-slate-600">New to driving in Canada? You can also explore our <a href="/courses/new-to-canada/" className="font-semibold text-[#1d52a1] underline">New to Canada course</a>.</p></div>
      <div className="divide-y divide-[#d7dcd9] border-y border-[#d7dcd9]">{page.faqs.map(faq=><details key={faq.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-1 font-bold text-[#17354a] [&::-webkit-details-marker]:hidden">{faq.question}<span className="text-xl font-normal transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">+</span></summary><p className="mt-4 max-w-2xl pr-7 leading-7 text-slate-600">{faq.answer}</p></details>)}</div></div>
    </section>
  </>;
}
