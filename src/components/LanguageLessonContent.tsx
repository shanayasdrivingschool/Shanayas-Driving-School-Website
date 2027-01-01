import LanguageLessonFacts from "./LanguageLessonFacts";
import type { ReactNode } from "react";
import type { LanguageLessonPage } from "@/data/languageLessonPages";
import { lessonLanguages, languageAvailabilityNotice } from "@/data/lessonLanguages";
import { vehiclePhotos } from "@/data/vehiclePhotos";
import VehicleGallery from "./VehicleGallery";
import pageStyles from "./MultilingualContent.css?inline";
import detailStyles from "./LanguageLessonContent.css?inline";

type Props = { page: LanguageLessonPage; header?: ReactNode; form?: ReactNode };
export default function LanguageLessonContent({ page, header, form }: Props) {
  const car = vehiclePhotos[1];
  return <div className="language-page language-detail">
    <style dangerouslySetInnerHTML={{ __html: pageStyles + detailStyles }} />
    <div className="language-header">{header}</div>
    <section className="language-hero" aria-labelledby="language-title">
      <div className="language-wrap">
        <nav className="language-breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/multilingual-driving-lessons/">Multilingual lessons</a><span aria-hidden="true">/</span><span aria-current="page">{page.breadcrumbs[page.breadcrumbs.length - 1].name}</span></nav>
        <div className="language-hero-grid">
          <div className="language-intro language-enter">
            <p className="language-eyebrow">Victoria &amp; Langford · {page.name} {page.instructorSpoken ? "lessons" : "information"}</p>
            <h1 id="language-title">{page.instructorSpoken ? "Driving lessons." : "Language information."}<br /><em>{page.instructorSpoken ? "In " : "For "}{page.name}{page.instructorSpoken ? "." : " readers."}</em></h1>
            <p className="language-lead">{page.intro}</p>
            {lessonLanguages.find(language => language.slug === page.slug && language.code !== "en") && <a className="language-native-switch" href={lessonLanguages.find(language => language.slug === page.slug)!.nativePath} hrefLang={page.code} lang={page.code}>{page.native} ↗</a>}
            <p className="language-native-label" lang={page.code} dir={["ur", "ar", "fa"].includes(page.code) ? "rtl" : undefined}>{page.native}</p>
            <div className="language-detail-actions"><a className="language-button" href="#language-enquiry" data-language-cta="hero-enquire">Ask about {page.instructorSpoken ? `${page.name} lessons` : "communication options"} <span aria-hidden="true">↗</span></a><a href="tel:+12505423673" data-language-cta="hero-call">Call 250-542-3673</a></div>
            <p className="language-availability">{page.instructorSpoken ? "Confirm your instructor, time and lesson arrangements before booking." : `No ${page.name}-speaking instructor is currently available. AI-assisted communication is different from instruction in ${page.name}.`}</p>
            <div className="language-car-note"><img src={car.src} srcSet={car.srcSet} sizes="(min-width: 1024px) 300px, (min-width: 640px) 260px, 48vw" width={car.width} height={car.height} loading="eager" decoding="async" alt={car.alt} /><div><span className="language-note-kicker">Shanaya’s Driving School</span><p>Your questions.<br />Your next chapter.</p></div></div>
          </div>
          <div id="language-enquiry" className="language-enquiry language-enter language-enter-delay">
            {form ?? <div className="language-form-fallback"><p className="language-form-kicker">A conversation before booking</p><h2 id="language-enquiry-title">Ask about {page.instructorSpoken ? `${page.name} lessons` : "communication options"}.</h2><p>{languageAvailabilityNotice}</p><p>Call or email with your preferred language, name, phone number and neighbourhood. We’ll discuss available support and lesson options.</p><a className="language-button" href="tel:+12505423673">Call 250-542-3673</a><a href="mailto:book@drivingschoolbc.ca">book@drivingschoolbc.ca</a><p>No payment to enquire. No lesson reserved yet.</p></div>}
          </div>
        </div>
      </div>
    </section>
    <LanguageLessonFacts language={page.instructorSpoken ? page.name : undefined} />
    <section className="language-wrap language-detail-focus" aria-labelledby="language-focus-title">
      <div><p className="language-section-kicker">What helps you learn?</p><h2 id="language-focus-title">{page.focusTitle}</h2><p>{page.focus}</p><ul>{page.preferences.map(item => <li key={item}>{item}</li>)}</ul></div>
      <aside className="language-message-example" aria-labelledby="language-example-title"><p className="language-section-kicker">Make the first message yours</p><h3 id="language-example-title">An enquiry you can adapt</h3><blockquote>{page.example}</blockquote><p className="language-example-note">Example message, not a student testimonial. Change the details to match your needs.</p><a href="#language-enquiry" data-language-cta="example-enquire">Share your preferences <span aria-hidden="true">↗</span></a></aside>
    </section>
    <section className="language-detail-resources" aria-labelledby="language-resources-title"><div className="language-wrap"><div className="language-section-intro"><p className="language-section-kicker">Useful reading before you book</p><h2 id="language-resources-title">{page.resourceTitle}</h2><p>{page.resourceText}</p></div><div className="language-resource-grid">{page.resources.map((resource, index) => <a key={resource.url} href={resource.url}><span className="language-section-kicker">Official ICBC resource</span><h3 id={`language-resource-${index + 1}`}>{resource.title} <span aria-hidden="true">↗</span></h3><p>{resource.text}</p></a>)}</div><p className="language-official-note">Private lesson language support does not determine official test arrangements. <a href="https://www.icbc.com/driver-licensing/visit-dl-office/Translation-service">Check ICBC’s test-language guidance</a> for the service you need.</p></div></section>
    <section className="language-local" aria-labelledby="language-local-title"><div className="language-wrap language-local-grid"><div className="language-gallery"><VehicleGallery headingLevel="h2" /></div><div className="language-local-copy"><p className="language-section-kicker">Your local driving school</p><h2 id="language-local-title">Tell us where<br />you’d like to learn.</h2><p>Share your city or neighbourhood, driving experience and preferred times. Confirm the meeting point, lesson duration, full price and language arrangement before booking or travelling.</p><div className="language-location-links"><a href="/locations/langford/">Langford location ↗</a><a href="/locations/victoria-james-bay/">Victoria location ↗</a></div><p className="language-newcomer"><a href="/pricing/">Explore lesson prices and conditions</a>, then ask for the quote that applies to your booking.</p></div></div></section>
    <section className="language-wrap language-detail-reading" aria-labelledby="language-reading-title"><h2 id="language-reading-title">Plan your next step.</h2><div><a href="/blog/driving-lesson-languages-vs-icbc-test-languages/">Compare lesson languages and ICBC resource options ↗</a><a href="/blog/learning-to-drive-victoria-english-second-language/">Prepare your questions when English is an additional language ↗</a><a href="/blog/choosing-driving-school-first-time-victoria-langford/">Questions to ask when choosing a driving school ↗</a><a href="/courses/new-to-canada/">Explore lessons for drivers new to Canada ↗</a></div></section>
    <section className="language-wrap language-faq" aria-labelledby="language-questions"><div><p className="language-section-kicker">Before you enquire</p><h2 id="language-questions">Your {page.name}<br />{page.instructorSpoken ? "lesson" : "communication"} questions.</h2><p>Something else on your mind?</p><a href="mailto:book@drivingschoolbc.ca">Email our team ↗</a></div><div className="language-faq-list">{page.faqs.map(faq => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div></section>
    <section className="language-directory language-wrap" aria-labelledby="language-directory-title"><h2 id="language-directory-title">Instructor languages and translated information.</h2><nav aria-label="Lesson languages">{lessonLanguages.map(language => <a key={language.slug} href={language.path} aria-current={language.slug === page.slug ? "page" : undefined}>{language.name} — {language.instructorSpoken ? "Instructor-spoken" : "Translated information"}<span lang={language.code} dir={language.direction}>{language.native}</span></a>)}</nav><p>Prefer another language? <a href="/multilingual-driving-lessons/#language-enquiry">Send a language request</a> and we’ll confirm what’s available.</p></section>
    <section className="language-closing" aria-labelledby="language-closing-title"><div className="language-wrap"><div><p className="language-eyebrow">Your language. Your lesson enquiry.</p><h2 id="language-closing-title">Let’s talk<br /><em>about {page.instructorSpoken ? `${page.name} lessons` : "communication options"}.</em></h2><p>Share your preferences. Confirm the details before booking.</p></div><div className="language-closing-actions"><a className="language-button" href="#language-enquiry" data-language-cta="closing-enquire">Enquire about {page.instructorSpoken ? `${page.name} lessons` : "communication options"} ↗</a><a href="tel:+12505423673" data-language-cta="closing-call">Call 250-542-3673</a></div></div></section>
  </div>;
}
