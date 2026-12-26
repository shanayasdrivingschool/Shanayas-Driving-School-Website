import { VehicleGallerySection } from "@/components/VehicleGallery";
import LocationContact from "@/components/LocationContact";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Phone, Star } from "lucide-react";
import PageNameSection from "@/components/PageNameSection";
import SiteFooter from "@/components/SiteFooter";
import FreeTrialCallback from "@/components/FreeTrialCallback";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { roadTestAssessment as offer } from "@/data/roadTestAssessment";
import { freeTrialPage } from "@/data/freeTrialPage";
import { branchLocations } from "@/data/branchLocations";
import "./FreeTrial.css";
import "./RoadTestAssessment.css";

const reviews = freeTrialPage.reviews.filter(review => ["Harriet", "Alfred Taban"].includes(review.name));
const buttonClass = "assessment-primary";
export default function RoadTestAssessment() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const request = (button: HTMLButtonElement) => { trigger.current = button; setOpen(true); };
  return <main className="free-trial-page assessment-page">
    <PageNameSection eyebrow="Victoria & Langford · Private driving assessment" title={<>Road Test Assessment<br /><span className="text-[#F5B13A]">Only $99 <small className="assessment-hero-tax">+ GST</small></span></>} description={offer.intro} backgroundImage={offer.image} backgroundImagePosition="center 46%" overlayGradient="linear-gradient(180deg,rgba(10,30,53,.82),rgba(10,30,53,.82))" minHeightClassName="min-h-[540px] md:min-h-[620px]" contentClassName="trial-hero-content" titleClassName="trial-hero-title text-white" actions={<><button type="button" className={buttonClass} onClick={e => request(e.currentTarget)}>Book My Free Consultation <ArrowRight size={18} aria-hidden="true" /></button><a className="assessment-phone" href="tel:+12505423673"><Phone size={18} aria-hidden="true" />Call 250-542-3673</a></>} />
    <FreeTrialCallback open={open} onOpenChange={setOpen} triggerRef={trigger} context={{ sourcePage: offer.path, landingPageId: "road-test-assessment", goal: "$99 road-test assessment — 90 minutes + GST", description: "Leave your details and we’ll contact you about the 90-minute, $99 + GST road-test assessment.", note: "Callback requested for the $99 CAD + GST, 90-minute mock road-test assessment. Includes school dual-control car, one session report, instructor feedback and discussion. No appointment has been booked." }} />
    <section className="assessment-section" aria-labelledby="assessment-purpose">
      <div className="assessment-container assessment-intro">
        <div><p className="assessment-kicker">Before test day</p><h2 id="assessment-purpose">A clearer picture of your driving</h2><p className="assessment-body">If you’re unsure what to practise next, start with an assessment. Bring your questions, tell us what feels difficult and discuss your preparation with an instructor.</p><p className="assessment-body">Already attempted a road test? Bring your feedback so you can discuss the areas you want to revisit.</p></div>
        <aside className="assessment-offer" aria-label="Road test assessment offer"><p className="assessment-kicker">90-minute road-test assessment</p><p className="assessment-price">$99 <span>CAD + GST</span></p><p>Promotional price for your mock road-test assessment.</p><ul className="assessment-inclusions">{offer.inclusions.map(item => <li key={item}>{item}</li>)}</ul><button type="button" className={buttonClass} onClick={e => request(e.currentTarget)}>Ask about your assessment <ArrowRight size={18} aria-hidden="true" /></button><p className="assessment-small">No payment details needed to enquire. Appointment confirmed by our team.</p></aside>
      </div>
      <div className="assessment-container assessment-outcomes">{offer.outcomes.map((item, i) => <article key={item.title}><span className="assessment-number">0{i + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
    </section>
    <section className="assessment-section assessment-blue" aria-labelledby="assessment-how"><div className="assessment-container"><p className="assessment-kicker">Your next step</p><h2 id="assessment-how">Arrange your assessment in three steps</h2><ol className="assessment-steps">{offer.steps.map((step, i) => <li key={step.title}><span className="assessment-number">{i + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol></div></section>
    <section className="assessment-section" aria-labelledby="assessment-expectations"><div className="assessment-container assessment-intro"><div><p className="assessment-kicker">Know what you’re booking</p><h2 id="assessment-expectations">Preparation, with a clear next step</h2></div><div className="assessment-explainer"><h3>A private driving assessment</h3><p>Use the session to discuss your driving preparation and areas to work on. The assessment cannot predict or guarantee your road-test result.</p><h3>Your official test is separate</h3><p>This service does not replace an ICBC road-test appointment or issue a licence. See <a href="https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment" target="_blank" rel="noreferrer">ICBC’s official appointment guidance</a> for test-day requirements.</p><Link to="/policies/cancellation-and-rescheduling">Read our cancellation and rescheduling policy</Link></div></div></section>
    <section className="assessment-section assessment-reviews" aria-labelledby="assessment-reviews"><div className="assessment-container"><p className="assessment-kicker">Student experiences</p><h2 id="assessment-reviews">Feedback on our instruction</h2><p className="assessment-small">Selected five-star Google reviews about instruction. These reviews do not describe the new $99 offer. Individual experiences; results vary.</p><div className="assessment-review-grid">{reviews.map(review => <figure key={review.name}><div className="assessment-stars" role="img" aria-label="5 out of 5 stars">{Array.from({length:5},(_,i)=><Star key={i} size={18} fill="currentColor" aria-hidden="true" />)}</div><blockquote>“{review.quote}”</blockquote><figcaption><a href={review.reviewUrl} target="_blank" rel="noreferrer">{review.name} · Read Google review</a></figcaption></figure>)}</div></div></section>
    <section className="assessment-section" aria-labelledby="assessment-faq"><div className="assessment-container assessment-faq"><p className="assessment-kicker">Questions before you book</p><h2 id="assessment-faq">Road-test assessment questions</h2><Accordion type="single" collapsible>{offer.faqs.map((faq,i)=><AccordionItem key={faq.question} value={`assessment-${i}`}><AccordionTrigger className="text-left font-bold">{faq.question}</AccordionTrigger><AccordionContent>{faq.answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>
    <section className="assessment-section assessment-final"><div className="assessment-container"><p className="assessment-kicker">Victoria & Langford</p><h2>Make your next practice session count</h2><p>Ask about the 90-minute, $99 + GST road-test assessment. We’ll help you arrange the next step.</p><button type="button" className={buttonClass} onClick={e => request(e.currentTarget)}>Book My Free Consultation <ArrowRight size={18} aria-hidden="true" /></button><div className="assessment-branches">{branchLocations.map(branch=><LocationContact key={branch.id} branch={branch} />)}</div></div></section>
    <VehicleGallerySection />
      <SiteFooter />
  </main>;
}
