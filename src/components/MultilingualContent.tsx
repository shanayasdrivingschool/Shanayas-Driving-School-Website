import LanguageLessonFacts from "./LanguageLessonFacts";
import LanguageRotator from "@/components/LanguageRotator";
import VehicleGallery from "@/components/VehicleGallery";
import type { ReactNode } from "react";
import { multilingualPage as page } from "@/data/multilingualPage";
import { vehiclePhotos } from "@/data/vehiclePhotos";
import { lessonLanguages, languageAvailabilityNotice } from "@/data/lessonLanguages";
import pageStyles from "./MultilingualContent.css?inline";

const Arrow = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
const Phone = () => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m7 3 3 5-2 2a14 14 0 0 0 6 6l2-2 5 3-1 4C10 23 1 14 3 4l4-1Z" /></svg>;

type Props = { header?: ReactNode; form?: ReactNode };

export default function MultilingualContent({ header, form }: Props) {
  const car = vehiclePhotos[1];
  return <div className="language-page">
    <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
    <div className="language-header">{header}</div>
    <section className="language-hero" aria-labelledby="language-title">
      <div className="language-wrap language-hero-grid">
        <div className="language-intro language-enter">
          <p className="language-eyebrow"><span aria-hidden="true" />Victoria &amp; Langford · Multilingual lessons</p>
          <h1 id="language-title">Driving lessons.<br /><em>In a language<br className="hidden sm:block" /> you know.</em></h1>
          <p className="language-lead">{page.intro}</p>
          <LanguageRotator />
          <p className="language-availability">{languageAvailabilityNotice} <a href="#language-enquiry" data-language-cta="another-language">Another language? Tell us what you need.</a></p>
          <div className="language-car-note">
            <img src={car.src} srcSet={car.srcSet} sizes="(min-width: 1024px) 300px, (min-width: 640px) 260px, 48vw" width={car.width} height={car.height} loading="eager" decoding="async" alt={car.alt} />
            <div><span className="language-note-kicker">Your local driving school</span><p>Your questions.<br />Your next chapter.</p><a href="tel:+12505423673" data-language-cta="photo-call"><Phone />250-542-3673</a></div>
          </div>
        </div>
        <div id="language-enquiry" className="language-enquiry language-enter language-enter-delay">
          {form ?? <div className="language-form-fallback"><p className="language-form-kicker">Let’s find your next step</p><h2 id="language-enquiry-title">Your language.<br />Your driving lessons.</h2><p>Tell us your preferred language, name, phone number and neighbourhood. We’ll confirm available support and lesson details before you book.</p><a className="language-button" href="tel:+12505423673">Call 250-542-3673</a><a href="mailto:book@drivingschoolbc.ca">book@drivingschoolbc.ca</a></div>}
          <a className="language-hero-call" href="tel:+12505423673" data-language-cta="hero-call"><Phone /><span>Rather have a chat? <strong>250-542-3673</strong></span><Arrow /></a>
        </div>
      </div>
    </section>

    <nav aria-label="Breadcrumb" className="language-wrap py-4 text-sm"><a href="/" className="inline-flex min-h-11 items-center underline">Home</a><span aria-hidden="true"> / </span><span aria-current="page">Multilingual lessons</span></nav>
    <LanguageLessonFacts />

    <section className="language-comfort language-wrap" aria-labelledby="language-comfort-title">
      <div className="language-section-intro"><p className="language-section-kicker">Room for your questions</p><h2 id="language-comfort-title">A familiar language.<br /><em>A comfortable place to start.</em></h2><p>Tell us what helps you learn. We’ll talk through the options with you.</p></div>
      <div className="language-benefits">{page.benefits.map((item, index) => <article key={item.title}><span className="language-step-number" aria-hidden="true">0{index + 1}</span><h3 id={`language-benefit-${index + 1}`}>{item.title}</h3><p>{item.text}</p></article>)}</div>
    </section>

    <section className="language-local" aria-labelledby="language-local-title">
      <div className="language-wrap language-local-grid">
        <div className="language-gallery"><VehicleGallery headingLevel="h2" /></div>
        <div className="language-local-copy"><p className="language-section-kicker">Real lessons. Local roads.</p><h2 id="language-local-title">Your next chapter<br />starts close to home.</h2><p>Driving lessons in Victoria and Langford. Share your neighbourhood and preferred times so we can discuss your lesson and meeting point.</p><div className="language-location-links"><a href="/locations/langford/">Langford location <Arrow /></a><a href="/locations/victoria-james-bay/">Victoria location <Arrow /></a></div><p className="language-newcomer">New to driving in Canada? Explore our <a href="/courses/new-to-canada/">New to Canada course</a>.</p></div>
      </div>
    </section>

    <section className="language-wrap language-how" aria-labelledby="language-how-title">
      <div className="language-section-intro"><p className="language-section-kicker">From hello to your next step</p><h2 id="language-how-title">Let’s start with a conversation.</h2></div>
      <ol className="language-steps">{page.steps.map((step, index) => <li key={step.title}><span aria-hidden="true">0{index + 1}</span><div><h3 id={`language-step-${index + 1}`}>{step.title}</h3><p>{step.text}</p></div></li>)}</ol>
    </section>

    <section className="language-wrap language-faq" aria-labelledby="language-questions">
      <div><p className="language-section-kicker">Before you enquire</p><h2 id="language-questions">A few good<br />questions.</h2><p>Something else on your mind?</p><a href="mailto:book@drivingschoolbc.ca">Email our team <Arrow /></a></div>
      <div className="language-faq-list">{page.faqs.map(faq => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div>
    </section>

    <section id="language-options" className="language-directory language-wrap" aria-labelledby="language-directory-title"><p className="language-section-kicker">A page for your language</p><h2 id="language-directory-title">Instructor languages and translated information.</h2><nav aria-label="Language information pages">{lessonLanguages.map(language => <a key={language.slug} href={language.path}>{language.name} — {language.instructorSpoken ? "Instructor-spoken" : "Translated information"}<span lang={language.code} dir={language.direction}>{language.native}</span></a>)}</nav><p>Translated pages do not mean we have instructors who speak those languages. <a href="/pricing/">Explore lesson prices and conditions</a> before requesting your quote.</p></section>
    <section className="language-closing" aria-labelledby="language-closing-title"><div className="language-wrap"><div><p className="language-eyebrow">Eight lesson languages. Your next step.</p><h2 id="language-closing-title">Your language.<br /><em>Let’s talk about your lessons.</em></h2><p>Other language requests are welcome. We’ll confirm what’s available before you book.</p></div><div className="language-closing-actions"><a href="#language-enquiry" className="language-button" data-language-cta="closing-enquire">Enquire about lessons <Arrow /></a><a href="tel:+12505423673" data-language-cta="closing-call"><Phone /> Call 250-542-3673</a></div></div></section>
  </div>;
}
