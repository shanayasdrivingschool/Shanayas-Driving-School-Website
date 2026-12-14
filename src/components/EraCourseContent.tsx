import LocationContact from "@/components/LocationContact";
import { branchContactLocations as branchLocations } from "@/data/branchContactInfo";
import { ArrowRight, Check, Phone } from "lucide-react";
import { eraCourseContent as content } from "@/data/eraCourseContent";

const heading = "text-3xl font-bold leading-tight text-[#1d52a1] sm:text-4xl";
const copy = "text-base leading-7 text-slate-600 sm:text-lg sm:leading-8";
const wrap = "mx-auto max-w-6xl px-4 sm:px-6";

export const EraCourseActions = () => (
  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
    <a href="/free-trial/" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c91d23] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#a9181e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]">
      Book a Free Trial Lesson <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </a>
    <a href="tel:+12505423673" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-base font-bold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]">
      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> Call 250-542-3673
    </a>
  </div>
);

const EraCourseContent = () => (
  <div id="era-preparation" className="[overflow-wrap:anywhere]">
    <section className="bg-slate-50 py-14 sm:py-20" aria-labelledby="era-start">
      <div className={`${wrap} grid items-center gap-10 lg:grid-cols-2`}>
        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#1d52a1]">Local support, at your pace</p>
          <h2 id="era-start" className={heading}>Prepare for your ERA close to home</h2>
          {content.intro.map(text => <p key={text} className={`${copy} mt-5`}>{text}</p>)}
          <div className="mt-7"><EraCourseActions /></div>
        </div>
        <figure>
          <img src="/vehicles/school-car-parked-960-16053d4845.webp" srcSet="/vehicles/school-car-parked-480-4b901a5c95.webp 480w, /vehicles/school-car-parked-960-16053d4845.webp 960w, /vehicles/school-car-parked-1280-89d295d67d.webp 1280w" sizes="(min-width: 1024px) 520px, 100vw" width="960" height="540" loading="lazy" decoding="async" alt="Shanaya’s branded driving-school car parked outdoors." className="aspect-video w-full rounded-2xl object-cover" />
          <figcaption className="mt-3 text-sm leading-6 text-slate-600">One-to-one preparation with Shanaya’s Driving School.</figcaption>
        </figure>
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="era-explained">
      <div className="max-w-3xl">
        <h2 id="era-explained" className={heading}>Referred for an ERA? Here’s what it is</h2>
        <p className={`${copy} mt-6`}>The Enhanced Road Assessment is administered by ICBC for RoadSafetyBC. It helps assess the driving ability of Class 5 and 7 drivers when there are concerns about the cognitive, motor or sensory abilities needed for driving. Referrals can happen at any age; age alone is not a reason for referral.</p>
        <p className={`${copy} mt-4`}>The appointment includes vehicle orientation, an on-road drive with feedback partway through, and a review afterwards. RoadSafetyBC considers the results alongside other information in your file when making its licensing decision.</p>
        <p className={`${copy} mt-4`}>Shanaya’s is an independent driving school. We help you practise and understand the process; we do not conduct the official ERA, decide your licence status or guarantee an outcome.</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-base font-semibold text-[#1d52a1]">
          <a className="underline underline-offset-4" href={content.officialUrl}>ICBC’s official ERA information</a>
          <a className="underline underline-offset-4" href="/blog/enhanced-road-assessment-victoria-preparation/">Read our full ERA preparation guide</a>
        </div>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[['01', 'Vehicle orientation', 'Get familiar with the vehicle and its safety controls.'], ['02', 'Drive and feedback', 'An on-road assessment with a parked feedback break partway through.'], ['03', 'Review afterwards', 'Review the drive; RoadSafetyBC makes the licensing decision.']].map(([number, title, text]) => (
          <div key={number} className="rounded-2xl border border-slate-200 p-6"><p className="font-bold text-[#1d52a1]">{number}</p><h3 className="mt-3 text-xl font-bold text-slate-900">{title}</h3><p className="mt-3 text-base leading-7 text-slate-600">{text}</p></div>
        ))}
      </div>
    </section>

    <section className="bg-slate-50 py-14 sm:py-20" aria-labelledby="era-skills">
      <div className={wrap}>
        <h2 id="era-skills" className={heading}>What your ERA preparation covers</h2>
        <p className={`${copy} mt-5 max-w-3xl`}>Your plan covers everyday driving skills and ERA tasks, with practice focused on the areas you need to refresh. These are preparation topics, not a promise of an identical assessment route.</p>
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          {content.skills.map((item, index) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"><p className="text-sm font-bold text-[#1d52a1]">{String(index + 1).padStart(2, '0')}</p><h3 className="mt-3 text-xl font-bold text-slate-900">{item.title}</h3><p className="mt-3 text-base leading-7 text-slate-600">{item.text}</p></article>)}
        </div>
        <p className="mt-6 text-sm leading-6 text-slate-600">Official task descriptions: <a href={content.policyUrl} className="font-semibold text-[#1d52a1] underline underline-offset-4">RoadSafetyBC’s ERA policy, section 4 (PDF)</a>.</p>
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="era-who">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 id="era-who" className={heading}>Who this preparation is for</h2>
          <ul className="mt-7 space-y-5">{content.audience.map(text => <li key={text} className="flex items-start gap-3 text-base leading-7 text-slate-600"><Check className="mt-1 h-5 w-5 shrink-0 text-[#1d52a1]" aria-hidden="true" /><span>{text}</span></li>)}</ul>
        </div>
        <figure>
          <img src="/landing/driving-lessons-langford.webp" width="1600" height="900" loading="lazy" decoding="async" alt="A quiet residential street with parked cars, trees and a sidewalk." className="aspect-video w-full rounded-2xl object-cover" />
          <figcaption className="mt-3 text-sm leading-6 text-slate-600">Practise everyday driving situations close to home. This is not an official ERA route.</figcaption>
        </figure>
      </div>
    </section>

    <section className="bg-[#eff4fb] py-14 sm:py-20" aria-labelledby="era-process">
      <div className={wrap}>
        <h2 id="era-process" className={heading}>How preparation works</h2>
        <ol className="mt-9 grid gap-6 md:grid-cols-2">{content.steps.map((step, index) => <li key={step.title} className="rounded-2xl bg-white p-6 sm:p-7"><span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1d52a1] font-bold text-white" aria-hidden="true">{index + 1}</span><h3 className="mt-4 text-xl font-bold text-slate-900">{step.title}</h3><p className="mt-3 text-base leading-7 text-slate-600">{step.text}</p></li>)}</ol>
        <p className="mb-6 mt-7 text-base leading-7 text-slate-600">Pickup arrangements follow our <a href="/policies/student-service-and-road-test-policy/#policy-section-7" className="font-semibold text-[#1d52a1] underline underline-offset-4">pickup and drop-off policy</a>.</p>
        <EraCourseActions />
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="era-why">
      <h2 id="era-why" className={heading}>Why prepare with Shanaya’s?</h2>
      <ul className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">{content.benefits.map(item => <li key={item.title} className="border-l-2 border-[#1d52a1] pl-5"><h3 className="text-xl font-bold text-slate-900">{item.title}</h3><p className="mt-2 text-base leading-7 text-slate-600">{item.text}</p></li>)}</ul>
    </section>

    <section className="bg-slate-50 py-14 sm:py-20" aria-labelledby="era-faq">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h2 id="era-faq" className={heading}>Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">{content.faqs.map(faq => <details key={faq.question} className="group py-2"><summary className="cursor-pointer py-4 pr-4 text-lg font-semibold leading-7 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]">{faq.question}</summary><p className="pb-5 text-base leading-7 text-slate-600">{faq.answer}</p></details>)}</div>
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`} aria-labelledby="era-contact">
      <div className="rounded-2xl border border-blue-100 bg-[#eff4fb] p-6 sm:p-10">
        <h2 id="era-contact" className={heading}>Prepare close to home, at your own pace</h2>
        <p className={`${copy} mb-7 mt-5 max-w-3xl`}>Request a free trial lesson, or call to arrange a private driving assessment. A local Langford instructor can help you plan your preparation for the Enhanced Road Assessment.</p>
        <EraCourseActions />
        <div className="mt-8 grid gap-8 text-sm text-slate-600 sm:grid-cols-2">{branchLocations.map(branch => <LocationContact key={branch.id} branch={branch} />)}</div>
      </div>
    </section>
  </div>
);

export default EraCourseContent;
