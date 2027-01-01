import type { ReactNode } from "react";
import type { NativeLanguagePage } from "@/data/nativeLanguagePages";
import { lessonLanguages } from "@/data/lessonLanguages";
import { vehiclePhotos } from "@/data/vehiclePhotos";
import VehicleGallery from "./VehicleGallery";
import sharedStyles from "./MultilingualContent.css?inline";
import nativeStyles from "./NativeLanguageContent.css?inline";

export default function NativeLanguageContent({ page, form }: { page: NativeLanguagePage; form?: ReactNode }) {
  const { ui } = page;
  const car = vehiclePhotos[1];
  return <div className="language-page native-language-page" lang={page.htmlLang} dir={page.direction}>
    <style dangerouslySetInnerHTML={{ __html: sharedStyles + nativeStyles }} />
    <header className="native-header"><div className="language-wrap">
      <a href="/" aria-label={ui.home}><img src="/logos/Driving School Logo Vertical - white.png" alt="Shanaya’s Driving School" width="100" height="100" /></a>
      <nav aria-label={ui.hub}><a href={page.englishPath} lang="en" hrefLang="en">English</a><a href="tel:+12505423673">{ui.call} <bdi>250-542-3673</bdi></a></nav>
    </div></header>
    <div className="native-main">
      <section className="language-hero" aria-labelledby="language-title"><div className="language-wrap">
        <nav className="native-breadcrumbs" aria-label="Breadcrumb"><a href="/">{ui.home}</a><span aria-hidden="true"> / </span><a href="/multilingual-driving-lessons/">{ui.hub}</a><span aria-hidden="true"> / </span><span aria-current="page">{page.native}</span></nav>
        <div className="language-hero-grid"><div className="language-intro">
          <p className="language-eyebrow">{ui.footer}</p><h1 id="language-title">{page.heading}</h1><p className="language-lead">{page.intro}</p>
          <div className="native-actions"><a className="language-button" href="#language-enquiry" data-language-cta="native-hero-enquire">{ui.enquire}<span aria-hidden="true">↗</span></a><a href="tel:+12505423673" data-language-cta="native-hero-call">{ui.call} <bdi>250-542-3673</bdi></a></div>
          <p className="language-availability">{page.availability}</p>
          <div className="language-car-note"><img src={car.src} srcSet={car.srcSet} sizes="(min-width:1024px) 300px, (min-width:640px) 260px, 48vw" alt={ui.photoAlt} width={car.width} height={car.height} loading="eager" decoding="async" /><div><span className="language-note-kicker" lang="en">Shanaya’s Driving School</span><p>{ui.carTitle}</p></div></div>
        </div><div id="language-enquiry" className="language-enquiry">{form ?? <div className="language-form-fallback"><p className="language-form-kicker">{page.form.kicker}</p><h2 id="language-enquiry-title">{page.form.heading}</h2><p>{page.form.intro}</p><p>{ui.formFallback}</p><a className="language-button" href="tel:+12505423673">{page.form.call}</a><a href="mailto:book@drivingschoolbc.ca" dir="ltr">book@drivingschoolbc.ca</a><p>{page.form.reassurance}</p></div>}</div></div>
      </div></section>
      <section className="language-wrap native-focus" aria-labelledby="native-focus-title"><div><p className="language-section-kicker">{ui.preferences}</p><h2 id="native-focus-title">{page.focusTitle}</h2><p>{page.focus}</p><ul>{page.preferences.map(point => <li key={point}>{point}</li>)}</ul></div><aside className="native-example"><h3 id="native-example-title">{ui.example}</h3><blockquote>{page.example}</blockquote><p>{ui.exampleNote}</p><a href="#language-enquiry" data-language-cta="native-example-enquire">{ui.enquire} ↗</a></aside></section>
      <section className="native-resources" aria-labelledby="native-resources-title"><div className="language-wrap"><h2 id="native-resources-title">{page.resourcesTitle}</h2><p>{page.resourceIntro}</p><div className="native-resource-grid">{page.resources.map((resource,index) => <a key={resource.url} href={resource.url}><span>{ui.resources} ({ui.englishNote})</span><h3 id={`native-resource-${index+1}`}>{resource.title} ↗</h3><p>{resource.text}</p></a>)}</div><p className="native-official-note">{ui.officialNote}</p></div></section>
      <section className="language-wrap native-car"><VehicleGallery headingLevel="h2" labels={ui} direction={page.direction} /><a className="native-price-link" href="/pricing/">{ui.prices} ({ui.englishNote}) ↗</a></section>
      <section className="language-wrap language-faq" aria-labelledby="native-questions"><div><p className="language-section-kicker">{page.native}</p><h2 id="native-questions">{ui.questions}</h2><a href="mailto:book@drivingschoolbc.ca" dir="ltr">book@drivingschoolbc.ca</a></div><div className="language-faq-list">{page.faqs.map(faq => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</div></section>
      <section className="language-wrap native-directory" aria-labelledby="native-directory-title"><h2 id="native-directory-title">{ui.otherLanguages}</h2><nav aria-label={ui.otherLanguages}>{lessonLanguages.map(language => <a key={language.slug} href={language.nativePath} lang={language.code} hrefLang={language.code} dir={language.direction} aria-current={language.slug === page.slug ? "page" : undefined}>{language.native}</a>)}</nav></section>
      <section className="language-closing" aria-labelledby="native-closing-title"><div className="language-wrap"><div><p className="language-eyebrow">{ui.footer}</p><h2 id="native-closing-title">{page.form.successHeading}</h2><p>{page.availability}</p></div><div className="language-closing-actions"><a className="language-button" href="#language-enquiry" data-language-cta="native-closing-enquire">{ui.enquire} ↗</a><a href="tel:+12505423673" data-language-cta="native-closing-call">{page.form.call}</a></div></div></section>
    </div>
    <footer className="native-footer"><div className="language-wrap"><p lang="en">Shanaya’s Driving School</p><a href="mailto:book@drivingschoolbc.ca" dir="ltr">book@drivingschoolbc.ca</a><a href="/policies/privacy-policy/">{ui.privacy} ({ui.englishNote})</a><a href={page.englishPath} lang="en" hrefLang="en">Read this page in English</a></div></footer>
  </div>;
}
