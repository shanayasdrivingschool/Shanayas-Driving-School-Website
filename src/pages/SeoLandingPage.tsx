import RoadTestEnquiry from "@/components/RoadTestEnquiry";
import PromotionDetails from "@/components/navigation/PromotionDetails";
import { useSearchParams } from "react-router-dom";
import { readNavigationChoice } from "@/lib/navigationState";
import { contextualContentHref, pageBookingHref, selectionHref, validPricedLocation } from "@/lib/bookingNavigation";
import { VehicleGallerySection } from "@/components/VehicleGallery";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { NavigationLink as Link } from "@/components/navigation/NavigationLink";
import PageNameSection from "@/components/PageNameSection";
import { siteCtaPrimaryClassName, siteCtaSecondaryClassName } from "@/components/SiteCtaSection";
import SiteFooter from "@/components/SiteFooter";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { seoLandingPagesById, type SeoLandingPageId } from "@/data/seoLandingPages";
import NotFound from "@/pages/NotFound";

type SeoLandingPageProps = {
  pageId: SeoLandingPageId;
};

const SeoLandingPage = ({ pageId }: SeoLandingPageProps) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const page = seoLandingPagesById[pageId];

  if (!page) {
    return <NotFound />;
  }

  const primaryHref = pageBookingHref(page.id, page.booking?.ctaHref);
  const secondaryHref = page.id === "pricing" ? "#contact-enquiry" : selectionHref("/courses", { location: validPricedLocation(page.id.replace(/^driving-lessons-/, "")) || undefined });
  const primaryLabel = page.id === "road-test-vehicle" ? "Check Car Availability" : page.primaryCtaLabel ?? "Book a lesson";
  const secondaryLabel = page.secondaryCtaLabel ?? "View courses";
  const isInformationGuide = [
    "icbc-approved-driving-school",
    "bc-graduated-licensing-program",
    "driver-education-training",
  ].includes(page.id);
  const hasDocumentedReviewBasis = Boolean(page.lastReviewed || page.officialSources?.length);

  return (
    <main className="bg-white text-[#202121]">
      <PageNameSection
        eyebrow={page.eyebrow}
        title={<span className="text-white">{page.h1}</span>}
        description={page.heroDescription}
        backgroundImage={page.heroImage}
        backgroundImagePosition="center"
        overlayGradient="linear-gradient(180deg,rgba(0,0,0,0.58) 0%,rgba(0,0,0,0.48) 100%)"
        minHeightClassName="min-h-[460px] sm:min-h-[540px] md:min-h-[620px]"
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-[#E6242A]">
              {page.eyebrow}
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight text-[#1d52a1] sm:text-5xl">
              {page.introTitle ?? page.h1}
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {page.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {page.pricingOffer ? (
              <aside className="mt-8 rounded-2xl border-l-4 border-[#1d52a1] bg-blue-50 p-5 sm:p-6" aria-label="Current promotional lesson pricing">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#1d52a1]">
                  Special promotional pricing
                </p>
                <p className="mt-2 text-lg leading-relaxed text-slate-800 sm:text-xl">
                  Our standard {page.pricingOffer.lessonDurationMinutes}-minute lesson is{" "}
                  <strong>${page.pricingOffer.standardHourlyRate.toFixed(2)} {page.pricingOffer.currency} plus GST</strong>.
                  When the {page.pricingOffer.discountPercent}% promotion is active and applies to your booking,
                  the rate is <strong>${page.pricingOffer.promotionalHourlyRate.toFixed(2)} per hour plus GST</strong>.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {page.pricingOffer.eligibilityNote} {page.pricingOffer.pickupNote}{" "}
                  <Link to={page.pricingOffer.policyHref} className="font-bold text-[#1d52a1] underline underline-offset-2 hover:text-[#17488d]">
                    Read the Promotions &amp; Discounts Policy.
                  </Link>
                </p>
              </aside>
            ) : null}
            {!isInformationGuide ? (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={primaryHref} className={siteCtaPrimaryClassName}>
                  {primaryLabel}
                </Link>
                <Link to={secondaryHref} className={siteCtaSecondaryClassName}>
                  {secondaryLabel}
                </Link>
              </div>
            ) : null}
          </div>

          <aside className="rounded-[32px] bg-[#F2F2F2] p-6 shadow-sm sm:p-8">
            {isInformationGuide ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B13A] text-[#202121]">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.14em] text-slate-500">Information status</p>
                    <p className="mt-1 text-lg font-black text-slate-900">
                      {hasDocumentedReviewBasis ? "Checked against official sources" : "Official verification recommended"}
                    </p>
                  </div>
                </div>
                <p className="mt-6 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Shanaya&apos;s is an independent driving school. ICBC remains the final authority for licence
                  eligibility, testing, restrictions and fees.
                </p>
                {page.lastReviewed ? (
                  <p className="mt-4 text-sm font-semibold text-slate-700">Information checked: {page.lastReviewed}</p>
                ) : null}
                {page.officialSources?.[0] ? (
                  <a
                    href={page.officialSources[0].href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1d52a1] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#17488d]"
                  >
                    Open the primary source
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : null}
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B13A] text-[#202121]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.14em] text-slate-500">Local service area</p>
                    <p className="mt-1 text-lg font-black text-slate-900">{page.serviceAreaTitle ?? "Greater Victoria and BC communities"}</p>
                  </div>
                </div>
                <ul className="mt-6 space-y-3 text-sm font-semibold text-slate-700 sm:text-base">
                  {(page.serviceAreas ?? ["Victoria", "Langford", "Colwood", "Sidney", "Sooke", "Duncan", "Salt Spring Island"]).map((area) => (
                    <li key={area} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1d52a1]" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
                {page.serviceAreaNote ? (
                  <p className="mt-6 text-sm leading-relaxed text-slate-600">{page.serviceAreaNote}</p>
                ) : null}
                <Link
                  to="#contact-enquiry"
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1d52a1] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#17488d]"
                >
                  Ask about availability
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </aside>
        </div>
      </section>

      {page.testimonial ? (
        <section className="bg-white pb-16 sm:pb-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <figure className="rounded-[28px] bg-[#F2F2F2] p-8 text-center shadow-sm sm:p-10">
              <div className="text-lg tracking-[0.35em] text-[#F5B13A]" aria-hidden>
                ★★★★★
              </div>
              <blockquote className="mt-4 text-xl font-semibold leading-relaxed text-slate-800 sm:text-2xl">
                &ldquo;{page.testimonial.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-sm font-black uppercase tracking-[0.14em] text-[#1d52a1]">
                {page.testimonial.name}
                <span className="ml-2 font-semibold normal-case tracking-normal text-slate-500">
                  {page.testimonial.location}
                </span>
              </figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      <section className="bg-[#F2F2F2] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="responsive-section-label text-center font-black text-gray-300/80">
            {isInformationGuide ? "Information guide" : "Details"}
          </p>
          <h2 className="responsive-section-title text-center font-black text-[#1d52a1]">
            {isInformationGuide ? "Key facts and decisions" : "What to know before booking"}
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {page.sections.map((section) => (
              <article key={section.title} className="rounded-[28px] bg-white p-6 shadow-sm sm:p-8">
                <h3 className="text-2xl font-black text-slate-900">{section.title}</h3>
                <p className="mt-4 text-base leading-relaxed text-slate-600">{section.body}</p>
                {section.source ? (
                  <a href={contextualContentHref(section.source.href, page.id)} target={section.source.href.startsWith("https://") ? "_blank" : undefined} rel="noopener noreferrer" onClick={(event) => {
                    const href = contextualContentHref(section.source!.href, page.id);
                    if ((href.startsWith("/") && !href.startsWith("//") || href.startsWith("?")) && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(href); }
                  }} className="mt-3 inline-block text-sm font-semibold text-[#1d52a1] underline underline-offset-4">
                    {section.source.label}
                  </a>
                ) : null}
                {section.bullets?.length ? (
                  <ul className="mt-5 space-y-3 text-sm font-semibold text-slate-700">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E6242A]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      {page.benefits?.length ? (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="max-w-3xl text-3xl font-black leading-tight text-[#1d52a1] sm:text-4xl">{page.benefitsTitle}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {page.benefits.map((benefit) => (
                <div key={benefit.title} className="border-t-2 border-[#F5B13A] pt-5">
                  <h3 className="text-xl font-bold text-slate-900">{benefit.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-600">{benefit.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {page.lessonSteps?.length ? (
        <section className="bg-[#F2F2F2] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="max-w-3xl text-3xl font-black leading-tight text-[#1d52a1] sm:text-4xl">{page.lessonStepsTitle}</h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {page.lessonSteps.map((step, index) => (
                <li key={step.title}>
                  <span aria-hidden="true" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1d52a1] text-lg font-bold text-white">{index + 1}</span>
                  <h3 className="mt-5 text-xl font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-600">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {page.booking ? (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14">
            <div>
              <h2 className="text-3xl font-black leading-tight text-[#1d52a1] sm:text-4xl">{page.booking.title}</h2>
              <p className="mt-5 leading-relaxed text-slate-600">{page.booking.body}</p>
              <Link to={primaryHref} className={`${siteCtaPrimaryClassName} mt-6`}>{page.id === "road-test-vehicle" ? primaryLabel : page.booking.ctaLabel ?? "Enquire about a lesson"}</Link>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Details to discuss before booking</h3>
              <ul className="mt-4 space-y-4">
                {page.booking.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-600">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#1d52a1]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-[#1d52a1]">
                <Link to="/payment-plan-options" className="underline underline-offset-4">View payment plans</Link>
                <Link to="/policies" className="underline underline-offset-4">Read our policies</Link>
                <Link to="#contact-enquiry" className="underline underline-offset-4">Contact us</Link>
              </div>
              {page.bookingSource ? (
                <p className="mt-5 text-sm text-slate-600">
                  Before choosing lessons, see <a href={page.bookingSource.href} target="_blank" rel="noopener noreferrer" className="text-[#1d52a1] underline underline-offset-4">{page.bookingSource.label}</a>.
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {page.faqs?.length ? (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <p className="responsive-section-label text-center font-black text-gray-300/80">FAQ</p>
            <h2 className="responsive-section-title text-center font-black text-[#1d52a1]">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="mt-10 space-y-4">
              {page.faqs.map((item, index) => (
                <AccordionItem
                  key={item.question}
                  value={`faq-${index}`}
                  className="rounded-2xl border border-slate-200 bg-[#F2F2F2] px-5"
                >
                  <AccordionTrigger className="text-left text-base font-black text-slate-900 hover:no-underline sm:text-lg">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      ) : null}

      {page.lastReviewed || page.officialSources?.length ? (
        <section className="border-y border-slate-200 bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#E6242A]">Editorial basis</p>
            <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">Official sources and review note</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Prepared by Shanaya&apos;s Driving School, an independent driving school. We are not ICBC and cannot
              issue licences or decide an applicant&apos;s eligibility. Confirm current requirements with the agency
              responsible for your licence.
            </p>
            {page.editorialNote ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">{page.editorialNote}</p>
            ) : null}
            {page.lastReviewed ? (
              <p className="mt-3 text-sm font-semibold text-slate-700">Information checked: {page.lastReviewed}</p>
            ) : null}
            {page.officialSources?.length ? (
              <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-slate-600 sm:text-base">
                {page.officialSources.map((source) => (
                  <li key={source.href}>
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#1d52a1] underline underline-offset-2 hover:text-[#17488d]"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              To report a factual error, email{" "}
              <a href="mailto:book@drivingschoolbc.ca" className="underline underline-offset-2">
                book@drivingschoolbc.ca
              </a>
              .
            </p>
          </div>
        </section>
      ) : null}

      {page.relatedLinks?.length ? (
        <section className="bg-[#F2F2F2] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="responsive-section-label text-center font-black text-gray-300/80">
              {isInformationGuide ? "Related reading" : "Service areas"}
            </p>
            <h2 className="responsive-section-title text-center font-black text-[#1d52a1]">
              {page.relatedLinksTitle ?? "Explore by area"}
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {page.relatedLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="group rounded-[28px] bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8"
                >
                  <h3 className="text-2xl font-black text-slate-900 transition-colors group-hover:text-[#1d52a1]">
                    {link.label}
                  </h3>
                  {link.description ? (
                    <p className="mt-3 text-base leading-relaxed text-slate-600">{link.description}</p>
                  ) : null}
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#E6242A]">
                    View details
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {page.id === "road-test-vehicle" && <section id="car-availability" className="scroll-mt-36 bg-slate-50 px-4 py-12"><div className="mx-auto max-w-2xl"><h2 className="mb-4 text-3xl font-black text-[#1d52a1]">Check Car Availability</h2><p className="mb-6">Send your requirements, even if your test is not booked yet. Our team will confirm availability and pricing before any reservation.</p><PromotionDetails /><RoadTestEnquiry sourcePage="/road-test-vehicle" service="lesson-road-test-prep-course" rentalOnly promotion={params.get("enquiry") === "rental-promotion" ? "$99 road-test car rental promotion" : undefined} onServiceChange={() => {}} locationId={params.get("location") || readNavigationChoice().location} formLocation="embedded" /></div></section>}
      <VehicleGallerySection />
      <SiteFooter showLeadForm={page.id !== "road-test-vehicle"} />
    </main>
  );
};

export default SeoLandingPage;
