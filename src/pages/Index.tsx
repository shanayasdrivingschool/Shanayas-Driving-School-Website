import { PACKAGE_BUILDER_HREF } from "@/lib/bookingNavigation";
import { headingAnchor } from "@/lib/headingAnchor";
import { VehicleGallerySection } from "@/components/VehicleGallery";
import { HERO_MASCOT_SRC, HERO_MASCOT_SIZES, heroMascot } from "@/data/responsiveImages";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import BrandWaveDivider from "@/components/BrandWaveDivider";
import HomeOffers from "@/components/HomeOffers";
import CustomPackagePromoCard from "@/components/CustomPackagePromoCard";
import InstallmentCtaSection from "@/components/InstallmentCtaSection";
import SafetyStandardsSection from "@/components/SafetyStandardsSection";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WhyChooseCarousel from "@/components/WhyChooseCarousel";
import AnimatedSection from "@/components/AnimatedSection";
import { TypingWords } from "@/components/ui/typing-words";
import { homeBlogSummaries } from "virtual:home-blog-summaries";

type Program = {
  title: string;
  description: string;
  highlights: string[];
  cta: string;
};

type Advantage = {
  title: string;
  text: string;
  image: string;
};

type ProcessStep = {
  step: string;
  title: string;
  lead: string;
  detail: string;
  image: string;
  highlightText?: string;
  highlightStartsNewLine?: boolean;
};

const programs: Program[] = [
  {
    title: "Fresh Start",
    description: "A step-by-step plan for new drivers to build confidence safely.",
    highlights: [
      "Core driving fundamentals",
      "Parking and On - road skills ",
      "City & Highway Driving",
      "Progress tracking",
    ],
    cta: "/packages/fresh-start",
  },
  {
    title: "Skill Builder",
    description: "Focused practice to help you prepare for test day.",
    highlights: [
      "Parking and merging confidence",
      "Busy-intersection practice",
      "Defensive driving techniques",
      "Targeted skill-building sessions",
    ],
    cta: "/packages/skill-builder",
  },
  {
    title: "Final Lap",
    description: "For experienced drivers preparing for their road test.",
    highlights: [
      "Private practice-drive sessions",
      "Road test evaluation checklist",
      "Last-minute confidence drills",
      "Test-day readiness strategy",
    ],
    cta: "/packages/final-lap",
  },
];

const advantages: Advantage[] = [
  {
    title: "Published Road-Test Skills",
    text: "Private lessons can use ICBC's public driving guides and Skills Explainer as references. Instruction is not an official ICBC test, route, score, approval, or endorsement.",
    image: "/why-choose/icbc-aligned-standards.webp",
  },
  {
    title: "Credential Verification",
    text: "B.C. requires paid driver training instructors to hold a current licence. Ask to see the credential for the instructor assigned to your booking.",
    image: "/why-choose/licensed-instructors.webp",
  },
  {
    title: "Training Vehicle Requirements",
    text: "B.C. regulations specify equipment and inspection requirements for Class 5 and 7 school vehicles. Confirm the vehicle arrangements for your lesson in writing.",
    image: "/why-choose/dual-control-vehicles-v2.webp",
  },
  {
    title: "Flexible Scheduling",
    text: "Ask about current weekday, weekend, instructor, and location availability before selecting a lesson or package.",
    image: "/why-choose/flexible-scheduling-v2.webp",
  },
  {
    title: "Knowledge Test Preparation",
    text: "Independent study support can supplement ICBC's official guide and practice test. A private score does not predict the official result.",
    image: "/why-choose/knowledge-test-prep.webp",
  },
  {
    title: "Instructor Feedback",
    text: "Private feedback can identify skills to practise next, but it is not an official ICBC assessment and cannot guarantee a test result.",
    image: "/why-choose/progress-tracking-v2.webp",
  },
  {
    title: "Pick Up & Drop Off Available",
    text: "Pickup and drop-off may be available depending on the location, instructor, lesson, and schedule. Confirm the arrangement before paying.",
    image: "/why-choose/pickup-dropoff-v2.webp",
  },
  {
    title: "Verified Langford Listing",
    text: "ICBC's general directory lists the school at 124-2770 Leigh Rd, Langford, BC V9B 4G1 for Class 5 and 7 driver training. A listing is not an endorsement.",
    image: "/why-choose/modern-facility-v2.webp",
  },
  {
    title: "Multi-Language Support",
    text: "Language support may be available. Contact the school to confirm the language and instructor availability needed for your booking.",
    image: "/why-choose/multi-language-v2.webp",
  }
];

const processSteps: ProcessStep[] = [
  {
  step: "01",
  title: "Welcome & Assessment",
  lead: "We start by asking about your driving experience and goals.",
  detail:
    "If you are new to driving, we guide you through the basics. If you already have experience, we begin with a short assessment drive to understand your strengths and areas for improvement. This helps us create a lesson plan that matches your comfort level and builds confidence from the start. Ruley believes every great driver begins with a strong foundation.",
  highlightText: "Ruley believes every great driver begins with a strong foundation.",
  highlightStartsNewLine: true,
  image: "/process/our-process-1.svg.webp",
},
{
  step: "02",
  title: "Skill Building",
  lead: "Work on the skills you want to improve, at a pace that suits you.",
  detail:
    "You will learn essential driving skills, including vehicle control, effective observation habits, smooth braking, parking techniques, and lane changes. Each lesson builds progressively to help you develop safe driving habits, improve road awareness, and gain confidence through consistent practice. Ruley says: The best drivers build confidence the right way: one skill, one lesson, one step at a time.",
  highlightText: "Ruley says: The best drivers build confidence the right way: one skill, one lesson, one step at a time.",
  highlightStartsNewLine: true,
  image: "/process/our-process-2.webp",
},
{
  step: "03",
  title: "Real Road Experience",
  lead: "Once the fundamentals are strong, we guide you into real traffic situations to develop practical driving confidence.",
  detail:
    "Students may practise city driving, intersections, lane positioning, and defensive driving techniques in real road environments. Confirm the assigned instructor, training vehicle, location, and lesson plan before booking. Ruley says: Real confidence grows when you practise in real traffic with the right support beside you.",
  highlightText: "Ruley says: Real confidence grows when you practice in real traffic with the right support beside you.",
  highlightStartsNewLine: true,
  image: "/process/our-process-3.webp",
},
{
  step: "04",
  title: "Mock Road Test Preparation",
  lead: "Before an official test, a private practice drive can identify skills that need more work.",
  detail:
    "A practice drive may use the skill groups in ICBC's public Skills Explainer, but it is not an official route, test, score, or prediction of the result. The instructor provides private feedback on what to practise next. Ruley reminds students that practice builds confidence.",
  highlightText: "Ruley reminds students that practice builds confidence.",
  highlightStartsNewLine: true,
  image: "/process/our-process-4.webp",
},
{
  step: "05",
  title: "Test Day Confidence",
  lead: "The final step reviews practical skills and the official appointment requirements.",
  detail:
    "We can review skills described in ICBC's public materials and direct you to ICBC's current test-day checklist. Only ICBC administers and scores the road test, and no lesson can guarantee a licence. Ruley says: Preparation means knowing what to bring and what to keep practising.",
  highlightText: "Ruley says: Preparation means knowing what to bring and what to keep practising.",
  highlightStartsNewLine: true,
  image: "/process/our-process-5.webp",
},
];

const renderProcessDetail = (step: ProcessStep) => {
  if (!step.highlightText || !step.detail.includes(step.highlightText)) {
    return step.detail;
  }

  const [before, after] = step.detail.split(step.highlightText);
  const beforeText = step.highlightStartsNewLine ? before.trimEnd() : before;

  return (
    <>
      {beforeText}
      {step.highlightStartsNewLine ? <br /> : null}
      <span className="font-semibold text-[#2563eb]">{step.highlightText}</span>
      {after}
    </>
  );
};

const heroVideoSrc = "/Misc/HeroSectionVid.webm";
const heroVideoPosterUrl = "/Misc/hero-video-poster.webp";

type HeroConnection = {
  effectiveType?: string;
  saveData?: boolean;
};

const HeroBackgroundMedia = () => {
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const connection = (navigator as Navigator & { connection?: HeroConnection }).connection;
    const saveData = connection?.saveData === true;
    const effectiveType = connection?.effectiveType ?? "";
    const isConstrainedConnection = ["slow-2g", "2g", "3g"].includes(effectiveType);

    if (prefersReducedMotion || !isDesktop || saveData || isConstrainedConnection) {
      return;
    }

    const enhancedWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    const scheduleVideoLoad = () => {
      if (enhancedWindow.requestIdleCallback) {
        idleId = enhancedWindow.requestIdleCallback(() => setShouldLoadVideo(true), { timeout: 1200 });
        return;
      }

      timeoutId = window.setTimeout(() => setShouldLoadVideo(true), 500);
    };

    if (document.readyState === "complete") {
      scheduleVideoLoad();
    } else {
      window.addEventListener("load", scheduleVideoLoad, { once: true });
    }

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      if (idleId && enhancedWindow.cancelIdleCallback) {
        enhancedWindow.cancelIdleCallback(idleId);
      }
      window.removeEventListener("load", scheduleVideoLoad);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-black">
      <img
        src={heroVideoPosterUrl}
        alt="Driving lesson road scene for Shanaya's Driving School"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {shouldLoadVideo ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroVideoPosterUrl}
          aria-hidden="true"
          tabIndex={-1}
          onLoadedData={() => setVideoReady(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={heroVideoSrc} type="video/webm" />
        </video>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-20 bg-gradient-to-b from-black via-black/95 to-transparent md:h-24 lg:h-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-20 bg-gradient-to-l from-black/80 to-transparent md:w-28 lg:w-36" />
    </div>
  );
};

const Index = () => {
  // Resolve direct section URLs after this lazy route mounts, and on hash changes.
  useEffect(() => {
    let frame = 0;
    const alignHeading = () => {
      if (!window.location.hash) return;
      let id: string;
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let target = document.getElementById(id);
        if (target && !target.getClientRects().length && /-(desktop|mobile)$/.test(id)) {
          target = document.getElementById(id.replace(/-(desktop|mobile)$/, id.endsWith("desktop") ? "-mobile" : "-desktop"));
        }
        target?.scrollIntoView({ block: "start", inline: "nearest" });
      });
    };
    alignHeading();
    window.addEventListener("hashchange", alignHeading);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", alignHeading); };
  }, []);

  const [visibleProcessRows, setVisibleProcessRows] = useState<boolean[]>(processSteps.map(() => false));
  const processRowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const handleReveal = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const index = Number((entry.target as HTMLDivElement).dataset.index ?? -1);
        if (index < 0) return;

        setVisibleProcessRows((current) => {
          if (current[index]) return current;
          const next = [...current];
          next[index] = true;
          return next;
        });

        observer.unobserve(entry.target);
      });
    };

    const observer = new IntersectionObserver(handleReveal, {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    });

    processRowRefs.current.forEach((rowNode) => {
      if (rowNode) observer.observe(rowNode);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main className="bg-[#ffffff] text-[#202121]">
      <section
        className="relative isolate min-h-[680px] w-full overflow-hidden text-white sm:min-h-[760px] md:min-h-[800px] lg:min-h-[860px]"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        <HeroBackgroundMedia />
        <div className="absolute inset-0 z-10 bg-[linear-gradient(67deg,rgba(0,0,0,0.68),rgba(113,113,113,0.55))]" />

        <div className="relative z-30 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SiteHeader tone="light" />

          <div className="grid min-h-[540px] items-end gap-8 pb-28 pt-6 sm:min-h-[620px] sm:pb-36 sm:pt-10 lg:min-h-[700px] lg:grid-cols-[1.18fr_0.82fr] lg:items-center lg:pb-44">
            <div className="w-full max-w-[820px] text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider md:text-[13px]">
                Victoria & Langford's driving school, serving Greater Victoria & the Gulf Islands.
              </p>
              <h1 id="homepage-title"
                className="mt-3 text-[clamp(1.7rem,5.4vw,3.12rem)] font-extrabold leading-[1.08] tracking-tight"
                style={{ textWrap: "balance" }}
              >
                <span className="block whitespace-nowrap">
                  We train{" "}
                  <TypingWords
                    words={["Confidence", "Safe Drivers", "Driving Skills", "Decision-Making"]}
                    className="text-[#F5C518]"
                    typingSpeed={90}
                    deletingSpeed={55}
                    pauseDuration={1100}
                  />
                </span>
                <span className="mt-1 block">that last beyond the test.</span>
              </h1>
              <p className="mt-4 max-w-[560px] text-[clamp(0.95rem,1.45vw,1.25rem)] leading-[1.4]">
                Class 5 and 7 driving lessons in Langford, Victoria, and listed B.C. service areas, with private feedback on practical driving skills.
              </p>
              <div className="mt-6 responsive-cta-row justify-start md:gap-4">
                <Link
                  to="/courses/make-your-own-class#product-location"
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-2 border-[#E6242A] bg-[#E6242A] px-8 py-3 text-center text-[clamp(1rem,1.35vw,1.2rem)] font-medium text-white transition-colors hover:border-[#C41E23] hover:bg-[#C41E23] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto md:px-10 md:py-3.5"
                >
                  Book now
                </Link>
                <Link
                  to="#contact-enquiry"
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-2 border-[#E6242A] bg-transparent px-8 py-3 text-center text-[clamp(1rem,1.35vw,1.2rem)] font-medium text-white transition-colors hover:border-[#C41E23] hover:bg-[#E6242A]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto md:px-10 md:py-3.5"
                >
                  Talk to sales
                </Link>
              </div>
              <img
                src={HERO_MASCOT_SRC} srcSet={heroMascot.srcSet} sizes={HERO_MASCOT_SIZES}
                alt="Driving school mascot"
                  width={795}
                  height={1200}
                  fetchPriority="high"
                decoding="async"
                className="mx-auto mt-6 block h-[clamp(250px,62vw,360px)] w-full max-w-[min(100%,360px)] object-contain lg:hidden"
              />
            </div>

            <div className="relative hidden lg:flex lg:justify-start">
              <div className="w-full max-w-[620px] lg:-ml-8">
                <img
                  src={HERO_MASCOT_SRC} srcSet={heroMascot.srcSet} sizes={HERO_MASCOT_SIZES}
                  alt="Driving school mascot"
                  width={795}
                  height={1200}
                  fetchPriority="high"
                  decoding="async"
                  className="h-[clamp(360px,36vw,460px)] w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        <BrandWaveDivider
          className="absolute inset-x-0 -bottom-px z-20 h-[170px] md:h-[235px] lg:h-[300px]"
          showBottomLine
        />
      </section>

      <HomeOffers />

      <AnimatedSection>
        <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="responsive-section-label text-center font-black text-gray-300/80">The Plan</p>
          <p className="mt-2 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#1d52a1] sm:text-sm">
            Professional Driving Education for Every Learner
          </p>
          <h2 id="lesson-roadmap" className="responsive-section-title text-center font-black text-[#1d52a1]">
            Your Roadmap to <span className="text-[#1d52a1]">Success</span>
          </h2>

          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {[
  {
    icon: (
      // Clipboard / Assessment Icon
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="2" width="6" height="4" rx="1"/>
        <path d="M9 4H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/>
        <path d="M9 12h6M9 16h6"/>
      </svg>
    ),
    title: "Step 1 - Assess",
    text: "We discuss your driving experience and goals to outline a private training plan. ICBC remains responsible for licence eligibility and testing.",
  },
  {
    icon: (
      // Steering Wheel / Skill Building Icon
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="12" r="2"/>
        <path d="M12 2v8M2 12h8M22 12h-8"/>
      </svg>
    ),
    title: "Step 2 - Build",
    text: "Lessons can work on vehicle control, observation, hazard awareness, defensive driving techniques, and decision-making at the learner's current level.",
  },
  {
    icon: (
      // Map / Navigation Icon
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="1 6 8 3 16 6 23 3 23 18 16 21 8 18 1 21 1 6"/>
        <line x1="8" y1="3" x2="8" y2="18"/>
        <line x1="16" y1="6" x2="16" y2="21"/>
      </svg>
    ),
    title: "Step 3 - Practice",
    text: "Private practice may cover intersections, lane changes, parking, merging, and the skill groups described in ICBC's public guides; it does not reproduce an official route or score.",
  },
  {
    icon: (
      // Shield / Success Icon
      <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
        <path d="M9 12l2 2 4-4"/>
      </svg>
    ),
    title: "Step 4 - Succeed",
    text: "A final private review can identify areas for further practice. It cannot determine readiness for ICBC or guarantee an official result.",
  },
].map((item) => (
              <div key={item.title} className="flex items-start gap-5 p-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5C518] text-[#202121]">
                  {item.icon}
                </span>
                <div>
                  <h3 id={headingAnchor("roadmap", item.title)} className="text-xl font-black text-[#202121] sm:text-2xl">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="responsive-section-label text-center font-black text-gray-300/80">Why Us</p>
            <h2 id="why-choose-us" className="responsive-section-title text-center font-black text-[#1d52a1]">Why Choose Us</h2>
            <p className="mx-auto mt-3 max-w-3xl text-center text-base text-slate-600 sm:text-lg">
              Verify the school record, instructor credential, service terms, and availability before booking
            </p>
            <div className="mt-10">
              <WhyChooseCarousel items={advantages} />
            </div>
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <section id="services" className="bg-[#F2F2F2] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="responsive-section-label text-center font-black text-gray-300/80">Courses</p>
            <h2 id="driving-packages" className="responsive-section-title text-center font-black text-[#1d52a1]">
              Driving Courses Designed for all levels
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-center text-base text-slate-600 sm:text-lg">
              Training options cover practical driving skills and private feedback. ICBC's free materials remain the official source for licensing and test requirements.
            </p>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {programs.map((program) => (
                <article
                  key={program.title}
                  className="flex h-full flex-col rounded-3xl bg-gradient-to-b from-[#F2F2F2] from-30% via-[#e8edf5] via-70% to-[#d0ddef] p-6 shadow-[0_16px_34px_rgba(14,30,64,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_rgba(29,82,161,0.18)]"
                >
                  <h3 id={headingAnchor("package", program.title)} className="text-3xl font-black text-[#202121]">{program.title}</h3>
                  <p className="mt-3 min-h-[56px] text-base leading-relaxed text-slate-600">{program.description}</p>
                  <ul className="mt-5 space-y-2 text-sm text-slate-700">
                    {program.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1d52a1]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={program.cta}
                    className="mt-6 inline-flex w-fit rounded-full bg-[#E6242A] px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C41E23]"
                  >
                    Explore {program.title}
                  </Link>
                </article>
              ))}
            </div>

            <CustomPackagePromoCard
              action={
                <Link
                  to={PACKAGE_BUILDER_HREF}
                  className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#1d52a1] px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-[#17488d]"
                >
                  Start building
                </Link>
              }
            />

            <div className="mt-10 flex justify-center">
              <Link
                to="/courses"
                className="inline-flex w-full max-w-[320px] items-center justify-center rounded-full bg-[#1d52a1] px-10 py-3.5 text-base font-bold leading-none text-[#ffffff] transition-colors hover:bg-[#001b42] sm:w-auto"
              >
                View all courses
              </Link>
            </div>
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <SafetyStandardsSection />
      </AnimatedSection>

      <AnimatedSection>
        <section className="bg-[#F2F2F2] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="responsive-section-label text-center font-black text-gray-300/80">Our process</p>
          <h2 id="how-lessons-work" className="responsive-section-title text-center font-black text-[#1d52a1]">How we do it</h2>

          <div className="relative mt-16">
            {processSteps.map((step, index) => {
              const textOnRight = index % 2 === 0;
              const numberTone = index % 2 === 0 ? "text-[#1d52a1]/30" : "text-[#E6242A]/20";
              const isLast = index === processSteps.length - 1;
              const isVisible = visibleProcessRows[index];

              return (
                <div
                  key={step.step}
                  ref={(node) => {
                    processRowRefs.current[index] = node;
                  }}
                  data-index={index}
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(24px)",
                    filter: isVisible ? "blur(0px)" : "blur(6px)",
                    transition:
                      "opacity 0.45s cubic-bezier(0.22,1,0.36,1), transform 0.45s cubic-bezier(0.22,1,0.36,1), filter 0.45s cubic-bezier(0.22,1,0.36,1)",
                    willChange: "opacity, transform, filter",
                  }}
                >
                  {/* ===== Desktop: 3-col grid ===== */}
                  <div className="hidden lg:grid" style={{ gridTemplateColumns: "1fr auto 1fr", gap: "3rem", alignItems: "center", padding: "1.5rem 0" }}>
                    {/* Col 1 */}
                    <div>
                      {!textOnRight && (
                        <div className="relative pt-12 text-right">
                          <span className={`pointer-events-none absolute top-0 right-0 text-7xl font-black leading-none select-none ${numberTone}`}>
                            {step.step}
                          </span>
                          <h3 id={`process-${step.step}-desktop`} className="relative text-3xl font-black leading-tight text-slate-800">{step.title}</h3>
                          <p className="mt-3 text-base font-bold leading-snug text-slate-700">{step.lead}</p>
                          <p className="mt-3 text-sm leading-relaxed text-slate-500">{renderProcessDetail(step)}</p>
                        </div>
                      )}
                    </div>

                    {/* Col 2 - image */}
                    <div style={{ width: "280px", height: "280px" }} className="flex-shrink-0">
                      <img
                        src={step.image}
                        alt={step.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    {/* Col 3 */}
                    <div>
                      {textOnRight && (
                        <div className="relative pt-12 text-left">
                          <span className={`pointer-events-none absolute top-0 left-0 text-7xl font-black leading-none select-none ${numberTone}`}>
                            {step.step}
                          </span>
                          <h3 id={`process-${step.step}-desktop`} className="relative text-3xl font-black leading-tight text-slate-800">{step.title}</h3>
                          <p className="mt-3 text-base font-bold leading-snug text-slate-700">{step.lead}</p>
                          <p className="mt-3 text-sm leading-relaxed text-slate-500">{renderProcessDetail(step)}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ===== Mobile: stacked ===== */}
                  <div className="flex flex-col items-center gap-4 py-6 lg:hidden">
                    <div className="h-56 w-56 sm:h-64 sm:w-64">
                      <img
                        src={step.image}
                        alt={step.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="relative w-full max-w-md pt-12 text-left">
                      <span className={`pointer-events-none absolute top-0 left-0 text-7xl font-black leading-none select-none ${numberTone}`}>
                        {step.step}
                      </span>
                      <h3 id={`process-${step.step}-mobile`} className="relative text-2xl font-black leading-tight text-slate-800">{step.title}</h3>
                      <p className="mt-3 text-base font-bold leading-snug text-slate-700">{step.lead}</p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-500">{renderProcessDetail(step)}</p>
                    </div>
                  </div>

                  {/* Connector */}
                  {!isLast && (
                    <div className="hidden md:flex justify-center">
                      <div style={{ height: "64px", width: "3px" }} className="bg-slate-300/60" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        </section>
      </AnimatedSection>

      {/* Knowledge Centre */}
      <AnimatedSection>
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="responsive-section-label text-center font-black text-gray-300/80">Knowledge Centre</p>
            <h2 id="driving-resources" className="text-center text-[clamp(1.75rem,5vw,2.75rem)] font-black text-[#1d52a1]">
              Educational Resources for New Drivers
            </h2>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {homeBlogSummaries.map((post) => (
                <Link
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-shadow hover:shadow-lg"
                >
                  <div className="relative h-56 w-full overflow-hidden">
                    <img
                      src={post.heroImage.replace("w=1400", "w=600")}
                      srcSet={post.heroImageSrcSet}
                      sizes="(min-width: 1024px) 352px, (min-width: 640px) calc((100vw - 80px) / 2), calc(100vw - 32px)"
                      alt={post.heroImageAlt ?? post.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 id={`resource-${post.slug}`} className="text-xl font-bold text-gray-900 group-hover:text-[#1d52a1] transition-colors">
                      {post.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm text-slate-600">{post.description}</p>
                    <div className="mt-6">
                      <span className="inline-block rounded-full bg-[#1d52a1] px-6 py-2.5 text-sm font-bold text-white transition-colors group-hover:bg-[#174291]">
                        Read this driving guide
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                to="/blog"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#1d52a1] px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-[#174291] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]"
              >
                View more
                <span className="sr-only"> blog posts</span>
              </Link>
            </div>
          </div>
        </section>
      </AnimatedSection>

      <AnimatedSection>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <InstallmentCtaSection />
        </div>
      </AnimatedSection>

      <AnimatedSection>
        <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="responsive-section-label text-center font-black text-gray-300/80">Local</p>
          <h2 id="service-areas" className="responsive-section-title text-center font-black text-[#1d52a1]">Service Area</h2>
          <p className="mx-auto mt-4 max-w-3xl text-center text-base text-slate-600 sm:text-lg">
            Current catalogue locations are shown below; confirm availability for your date and address
          </p>
        </div>

          <div className="mt-10 w-full">
              <iframe
                title="Driving school service area map"
                src="https://www.google.com/maps?q=124-2770%20Leigh%20Rd%2C%20Langford%2C%20BC%20V9B%204G1&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-[clamp(22rem,60vw,34rem)] w-full border-0"
              />
          </div>
        </section>
      </AnimatedSection>

      <VehicleGallerySection />
      <SiteFooter />
    </main>
  );
};

export default Index;


