import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const cardClass = "group flex min-w-0 flex-col overflow-hidden rounded-3xl p-6 transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] sm:p-8";
const actionClass = "mt-auto flex items-center justify-between gap-4 pt-6 text-sm font-bold";
const Arrow = () => <ArrowUpRight aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />;

export default function HomeOffers() {
  return (
    <section id="offers" aria-labelledby="offers-heading" className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-[#1d52a1]">Offers</p>
          <h2 id="offers-heading" className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Choose your next step.</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">Explore what’s included, check the terms and find the right starting point for you.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-12 lg:gap-5">
          <Link to="/policies/49-99-road-test-readiness-assessment/" aria-labelledby="offer-readiness-title" className={`${cardClass} bg-[#1d52a1] text-white md:col-span-7`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-semibold text-blue-100">A focused check before test day</span>
              <span className="rounded-full border border-white/30 px-3 py-1 text-sm font-medium">30 minutes</span>
            </div>
            <h3 id="offer-readiness-title" className="mt-5 text-2xl font-bold sm:text-3xl">Road-test readiness assessment</h3>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-5xl font-black tracking-tight sm:text-6xl">$49.99</span><span className="text-sm text-blue-100">CAD + applicable taxes</span></p>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-blue-50">An automatic school car and verbal feedback, all within your 30-minute session. No additional purchase required.</p>
            <p className="mt-3 text-sm leading-relaxed text-blue-100">Starts and ends at McKenzie ICBC. No pickup, written report, full mock test or test-car rental.</p>
            <span className={actionClass}>View assessment details <Arrow /></span>
          </Link>

          <Link to="/free-trial/" aria-labelledby="offer-trial-title" className="group flex min-w-0 flex-col overflow-hidden rounded-3xl bg-[#fff4d6] text-slate-900 transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] md:col-span-5">
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <p className="text-sm font-semibold text-[#775019]">Meet your instructor</p>
              <h3 id="offer-trial-title" className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Free trial lesson</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-700">30–60 minutes, depending on the instructor, circumstances and availability. We confirm the duration and arrangements with you.</p>
              <span className={actionClass}>Request your free trial <Arrow /></span>
            </div>
            <img src="/vehicles/school-car-street-960-b8406f077b.webp" alt="Shanaya’s Driving School car" width={960} height={540} loading="lazy" decoding="async" className="h-36 w-full object-cover object-[center_60%] sm:h-40" />
          </Link>

          <Link to="/lp/road-test-assessment/" aria-labelledby="offer-mock-title" className={`${cardClass} border border-slate-200 bg-slate-50 text-slate-900 md:col-span-5`}>
            <p className="text-sm font-semibold text-[#1d52a1]">A mock assessment with a session report</p>
            <h3 id="offer-mock-title" className="mt-3 text-2xl font-bold sm:text-3xl">90-minute road-test assessment</h3>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-5xl font-black tracking-tight text-[#1d52a1]">$99</span><span className="text-sm text-slate-600">CAD + GST</span></p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">Includes the school’s dual-control car during your session, one session report, instructor feedback and discussion.</p>
            <span className={`${actionClass} text-[#1d52a1]`}>Explore the 90-minute assessment <Arrow /></span>
          </Link>

          <Link to="/policies/99-road-test-car-rental/" aria-labelledby="offer-rental-title" className={`${cardClass} bg-[#142b43] text-white md:col-span-7`}>
            <p className="text-sm font-semibold text-slate-300">A car for your test day</p>
            <h3 id="offer-rental-title" className="mt-3 text-2xl font-bold sm:text-3xl">Road-test car rental</h3>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="text-5xl font-black tracking-tight">$99</span><span className="text-sm text-slate-300">CAD + applicable taxes / attempt</span></p>
            <div className="mt-5 border-l-2 border-[#F5B13A] pl-4">
              <p className="text-sm leading-relaxed text-slate-200">Each rental requires a separately purchased 90-minute lesson at $133.50.</p>
              <p className="mt-2 text-base font-bold text-[#ffd078]">Minimum total: $232.50 CAD + applicable taxes.</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">Automatic car at McKenzie ICBC. No pickup or warm-up. Other locations require confirmation and may cost extra.</p>
            <span className={actionClass}>See rental terms <Arrow /></span>
          </Link>
        </div>

        <p className="mt-5 max-w-4xl text-sm leading-relaxed text-slate-500">Offers are subject to availability and school confirmation. Assessments are independent school services, not official ICBC tests, and do not guarantee a pass. Open each offer for full details.</p>
      </div>
    </section>
  );
}
