import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Clock3, MapPin, Phone } from "lucide-react";
import { freeTrialPage as offer, trialTimeOptions, victoriaToday } from "@/data/freeTrialPage";
import { getCaptchaVerification } from "@/lib/captcha";
import { pushLeadConversion } from "@/lib/analytics";
import type { PaidLeadAttribution } from "@/lib/leadService";
import PageNameSection from "@/components/PageNameSection";
import SiteFooter from "@/components/SiteFooter";
import SiteCtaSection, { siteCtaPrimaryClassName } from "@/components/SiteCtaSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { branchLocations } from "@/data/branchLocations";
import "./FreeTrial.css";

const initialValues = { fullName: "", phone: "", email: "", address: "", city: "", date: "", time: "", notes: "", consent: false };
const readAttribution = (): PaidLeadAttribution => {
  const params = new URLSearchParams(window.location.search);
  const value = (key: string) => params.get(key)?.trim().slice(0, 300) || undefined;
  return { landingPageId: "free-trial", gclid: value("gclid"), utmSource: value("utm_source"), utmMedium: value("utm_medium"), utmCampaign: value("utm_campaign"), utmContent: value("utm_content"), utmTerm: value("utm_term"), campaign: value("campaign"), adGroup: value("adgroup") };
};

export default function FreeTrial() {
  const [values, setValues] = useState(initialValues);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const leadId = useRef(typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `trial-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const update = (key: keyof typeof initialValues, value: string | boolean) => setValues(current => ({ ...current, [key]: value }));
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current || sent) return;
    if (!values.fullName.trim() || !values.address.trim() || !values.city.trim()) {
      setError("Please enter your name, pickup address and city."); return;
    }
    if (values.phone.replace(/\D/g, "").length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setError("Please enter a valid email and a phone number with at least 10 digits."); return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || values.date < victoriaToday() || !trialTimeOptions.some(time => time === values.time) || !values.consent) {
      setError("Choose today or a future date, a preferred time, and confirm the contact agreement."); return;
    }
    lock.current = true; setBusy(true); setError("");
    try {
      const captcha = await getCaptchaVerification("free_trial_request");
      const { submitFreeTrialLead } = await import("@/lib/leadService");
      await submitFreeTrialLead({
        fullName: values.fullName, phone: values.phone, email: values.email,
        intent: "free_assessment_drive", sourcePage: offer.path,
        goal: "Free 30–60 minute trial lesson", serviceArea: values.city,
        startTiming: `${values.date}; ${values.time}; Victoria, BC time`,
        pickupAddress: values.address, preferredDate: values.date, preferredTime: values.time,
        note: `Free trial request (30–60 minutes; final time and duration to be confirmed). Pickup: ${values.address.trim()}, ${values.city.trim()}. Preferred: ${values.date}, ${values.time} (Victoria, BC time).${values.notes.trim() ? ` Instructor notes: ${values.notes.trim()}` : ""}`,
        marketingConsent: false, consentTimestamp: new Date().toISOString(), leadId: leadId.current,
        attribution: readAttribution(),
        captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
      pushLeadConversion({ intent: "free_assessment_drive", sourcePage: offer.path, emailProvided: true, leadId: leadId.current, landingPageId: "free-trial" });
    } catch {
      lock.current = false;
      setError("Your request couldn’t be sent. Your details are still here — please try again or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  return (
    <main className="bg-white text-[#202121]">
      <PageNameSection
        eyebrow="Free trial driving lessons · Victoria & the Westshore"
        title={<span className="text-white">Your free trial lesson<br />is <span className="text-[#F5B13A]">waiting for you.</span></span>}
        description={offer.intro}
        backgroundImage={offer.image}
        backgroundImagePosition="center 46%"
        overlayGradient="linear-gradient(180deg,rgba(10,30,53,0.72),rgba(10,30,53,0.65))"
        minHeightClassName="min-h-[540px] sm:min-h-[620px]"
        actions={<><a href="#trial-form" className={siteCtaPrimaryClassName}>Book your free trial <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></a><a href="tel:+12505423673" className="inline-flex items-center justify-center rounded-full border-2 border-white px-7 py-3 text-sm font-bold text-white">Call 250-542-3673</a></>}
      />
      <section aria-label="Your free trial at a glance" className="bg-white pb-10 pt-4">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3 sm:px-6">
          {[{ title: "A free first lesson", text: "No payment details to request", icon: CheckCircle2 }, { title: "30–60 minutes", text: "Duration confirmed before your lesson", icon: Clock3 }, { title: "A local starting point", text: "Victoria and the Westshore", icon: MapPin }].map(item => <div key={item.title} className="flex items-center gap-4 rounded-2xl bg-[#F2F2F2] px-5 py-5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5B13A]"><item.icon className="h-6 w-6 text-[#1d52a1]" aria-hidden="true" /></span><div><h2 className="font-black text-[#1d52a1]">{item.title}</h2><p className="mt-1 text-xs leading-relaxed text-slate-600">{item.text}</p></div></div>)}
        </div>
      </section>
      <section className="py-12 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-14">
          <div><p className="text-sm font-black uppercase tracking-[0.14em] text-[#E6242A]">Start with Shanaya’s</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#1d52a1] sm:text-4xl">{offer.overviewTitle}</h2><div className="mt-6 space-y-4 leading-relaxed text-slate-600">{offer.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><a href="#trial-form" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C91F24] px-7 py-3 font-bold text-white hover:bg-[#ac191f]">Book your free trial <ArrowRight size={18} aria-hidden="true" /></a></div>
          <figure className="overflow-hidden rounded-[28px] bg-[#F2F2F2] shadow-sm"><img src="/vehicles/school-car-street-960-b8406f077b.webp" width="960" height="720" loading="lazy" decoding="async" alt="Shanaya’s branded training car on a local street" className="aspect-[4/3] w-full object-cover" /><figcaption className="p-6"><p className="font-black text-[#1d52a1]">Get to know the school before your next step.</p><p className="mt-2 text-sm leading-relaxed text-slate-600">{offer.duration}</p></figcaption></figure>
        </div>
      </section>
      <section className="bg-[#F2F2F2] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="responsive-section-label text-center font-black text-gray-300/80">Your trial</p><h2 className="responsive-section-title text-center font-black text-[#1d52a1]">What to expect from your free lesson</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">The session’s focus is agreed with your instructor within the confirmed time. Here are the things you can discuss when arranging your trial.</p><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{offer.expectations.map((item, index) => <article key={item.title} className="rounded-[28px] bg-white p-6 shadow-sm"><span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1d52a1] font-black text-white">{index + 1}</span><h3 className="mt-5 text-xl font-black text-slate-900">{item.title}</h3><p className="mt-4 text-sm leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div>
      </section>
      <section className="py-14 sm:py-20"><div className="mx-auto max-w-6xl px-4 sm:px-6"><h2 className="text-center text-3xl font-black text-[#1d52a1] sm:text-4xl">A first step that fits where you are</h2><div className="mt-10 grid gap-8 md:grid-cols-3">{offer.audience.map(item => <article key={item.title} className="border-t-4 border-[#F5B13A] pt-5"><h3 className="text-xl font-black text-slate-900">{item.title}</h3><p className="mt-3 leading-relaxed text-slate-600">{item.text}</p></article>)}</div></div></section>
      <section className="bg-[#1d52a1] py-14 text-white sm:py-20"><div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="text-center text-sm font-bold uppercase tracking-[0.14em] text-[#F5B13A]">Three simple steps</p><h2 className="mt-3 text-center text-3xl font-black sm:text-4xl">How to arrange your free trial</h2><ol className="mt-10 grid gap-8 md:grid-cols-3">{offer.steps.map((step, index) => <li key={step.title} className="rounded-2xl border border-white/25 p-6"><span className="text-4xl font-black text-[#F5B13A]">0{index + 1}</span><h3 className="mt-4 text-xl font-black">{step.title}</h3><p className="mt-3 leading-relaxed text-blue-50">{step.text}</p></li>)}</ol></div></section>
      <section className="bg-[#F2F2F2] py-14 sm:py-20" aria-labelledby="trial-booking-title">
        <div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="responsive-section-label text-center font-black text-gray-300/80">Book your trial</p><h2 id="trial-booking-title" className="responsive-section-title text-center font-black text-[#1d52a1]">Let’s plan your first lesson</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">Share your details below. Your request goes to our team, who will contact you to confirm instructor availability and the arrangements.</p>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <aside className="space-y-7"><div className="rounded-[28px] bg-[#1d52a1] p-7 text-white"><p className="text-sm font-bold uppercase tracking-widest text-[#F5B13A]">Your free trial</p><p className="mt-3 text-4xl font-black">30–60 minutes</p><p className="mt-4 leading-relaxed text-blue-50">{offer.duration}</p><p className="mt-5 border-t border-white/25 pt-5 text-sm leading-relaxed">No payment details are needed. Your preferred time remains a request until the team confirms it.</p></div><div className="rounded-[28px] bg-white p-7"><h3 className="text-xl font-black text-[#1d52a1]">Before you send your request</h3><ul className="mt-5 space-y-4">{offer.preparation.map(item => <li key={item} className="flex gap-3 text-sm leading-relaxed text-slate-600"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C91F24]" aria-hidden="true" />{item}</li>)}</ul><a href="tel:+12505423673" className="mt-6 inline-flex items-center gap-2 font-bold text-[#1d52a1]"><Phone size={17} aria-hidden="true" /> Questions? 250-542-3673</a></div></aside>
        <div id="trial-form" className="trial-booking scroll-mt-28">
          {sent ? (
            <div ref={successRef} tabIndex={-1} role="status" className="trial-success">
              <CheckCircle2 size={52} strokeWidth={1.5} aria-hidden="true" />
              <p className="trial-eyebrow">REQUEST RECEIVED</p>
              <h2>You’re one step closer, {values.fullName.trim().split(/\s+/)[0]}.</h2>
              <p>Thanks for choosing Shanaya’s. Our team will contact you by phone or email to confirm your free trial.</p>
              <div className="trial-receipt">
                <p><strong>Your preferred date</strong>{new Date(`${values.date}T12:00:00Z`).toLocaleDateString("en-CA", { dateStyle: "long", timeZone: "UTC" })}</p>
                <p><strong>Your preferred time</strong>{values.time}<small>Victoria, BC time</small></p>
                <p><strong>Requested pickup</strong>{values.address}, {values.city}</p>
              </div>
              <p className="trial-confirm-note">Your time is not reserved yet. We’ll agree on the appointment, pickup point and 30–60 minute duration with you.</p>
              <a href="tel:+12505423673" className="trial-submit">Need to change it? Call us <Phone size={17} aria-hidden="true" /></a>
              <Link to="/" className="trial-back">Back to the homepage</Link>
            </div>
          ) : (
            <>
              <div className="trial-form-heading"><span className="trial-ticket">YOUR FREE TRIAL</span><h3>Request your free trial lesson</h3><p>Tell us what works for you. We’ll be in touch to confirm the details.</p></div>
              <form onSubmit={submit} aria-label="Request a free trial lesson" aria-busy={busy}>
                <fieldset disabled={busy} className="trial-fields">
                  <legend className="sr-only">Your contact and lesson preferences</legend>
                  <label>Full name<input name="fullName" autoComplete="name" required maxLength={150} value={values.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Your first and last name" /></label>
                  <div className="trial-pair">
                    <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={30} value={values.phone} onChange={e => update("phone", e.target.value)} placeholder="250 555 0123" /></label>
                    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={200} value={values.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" /></label>
                  </div>
                  <div className="trial-field-divider"><MapPin size={16} aria-hidden="true" /><span>Where shall we meet you?</span></div>
                  <label>Preferred pickup address<input name="address" autoComplete="street-address" required maxLength={200} value={values.address} onChange={e => update("address", e.target.value)} placeholder="Street address, including unit if applicable" /></label>
                  <label>City or community<input name="city" autoComplete="address-level2" required maxLength={80} value={values.city} onChange={e => update("city", e.target.value)} placeholder="e.g. Langford, Victoria or Colwood" /></label>
                  <div className="trial-pair">
                    <label>Preferred date<input name="date" type="date" min={victoriaToday()} required value={values.date} onChange={e => update("date", e.target.value)} /></label>
                    <div><label htmlFor="trial-preferred-time">Preferred time</label><select id="trial-preferred-time" name="time" required value={values.time} onChange={e => update("time", e.target.value)}><option value="">Choose a time</option>{trialTimeOptions.map(time => <option key={time}>{time}</option>)}</select></div>
                  </div>
                  <p className="trial-field-help">All times are local to Victoria, BC. This is your preference, not a reserved appointment.</p>
                  <label>Anything your instructor should know? <span className="trial-optional">Optional</span><textarea name="notes" rows={2} maxLength={1000} value={values.notes} onChange={e => update("notes", e.target.value)} placeholder="New to driving, feeling nervous, or a skill you want to work on…" /></label>
                  <label className="trial-consent"><input name="consent" type="checkbox" required checked={values.consent} onChange={e => update("consent", e.target.checked)} /><span>I agree to be contacted about my trial and understand that the team must confirm the time, pickup and duration. <Link to="/policies/privacy-policy" target="_blank" rel="noreferrer">Privacy policy</Link></span></label>
                </fieldset>
                {error ? <p ref={errorRef} tabIndex={-1} role="alert" className="trial-error">{error}</p> : null}
                <button type="submit" disabled={busy} className="trial-submit">{busy ? "Sending your request…" : "Request my free trial"}<ArrowRight size={19} aria-hidden="true" /></button>
                <p className="trial-no-payment"><Check size={14} aria-hidden="true" /> Free trial · No payment details needed</p>
              </form>
            </>
          )}
        </div>
        </div></div>
      </section>
      <section className="py-14 sm:py-20"><div className="mx-auto max-w-6xl px-4 sm:px-6"><p className="text-center text-sm font-black uppercase tracking-[0.14em] text-[#E6242A]">Close to home</p><h2 className="mt-3 text-center text-3xl font-black text-[#1d52a1] sm:text-4xl">Victoria &amp; Westshore pickup</h2><p className="mx-auto mt-5 max-w-2xl text-center leading-relaxed text-slate-600">Tell us your preferred pickup address and city. We’ll check availability and agree on a suitable meeting point before your trial.</p><div className="mt-9 grid gap-6 md:grid-cols-2">{branchLocations.map(branch => <article key={branch.id} className="rounded-[28px] border border-slate-200 p-7"><MapPin className="h-7 w-7 text-[#C91F24]" aria-hidden="true" /><h3 className="mt-4 text-xl font-black text-[#1d52a1]">{branch.label}</h3><p className="mt-3 leading-relaxed text-slate-600">{branch.street}, {branch.city}, BC {branch.postalCode}</p><Link to={branch.path} className="mt-5 inline-flex items-center gap-2 font-bold text-[#1d52a1]">View campus details <ArrowRight size={17} aria-hidden="true" /></Link></article>)}</div><p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-slate-600">If you continue with a course or package, you may choose up to two approved pickup/drop-off addresses in total. Changes need advance school approval. <Link to="/policies/student-service-and-road-test-policy" className="font-bold text-[#1d52a1] underline">Read the pickup policy.</Link></p></div></section>
      <section className="bg-[#F2F2F2] py-14 sm:py-20"><div className="mx-auto max-w-4xl px-4 sm:px-6"><p className="responsive-section-label text-center font-black text-gray-300/80">FAQ</p><h2 className="responsive-section-title text-center font-black text-[#1d52a1]">Your free trial questions, answered</h2><Accordion type="single" collapsible className="mt-10 space-y-4">{offer.faqs.map((faq, index) => <AccordionItem key={faq.question} value={`trial-${index}`} className="rounded-2xl border border-slate-200 bg-white px-5"><AccordionTrigger className="text-left font-black text-slate-900 hover:no-underline">{faq.question}</AccordionTrigger><AccordionContent className="leading-relaxed text-slate-600">{faq.answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>
      <SiteCtaSection eyebrow="Ready for your first step?" title={<>Start with a <span className="text-[#F5B13A]">free trial lesson.</span></>} description="Meet your instructor and discuss a starting point that suits your experience. Send your preferred date, time and pickup address to get started." supportingCopy="30–60 minutes, depending on the instructor, circumstances and availability. Final arrangements confirmed by our team." actions={<><a href="#trial-form" className={siteCtaPrimaryClassName}>Book your free trial</a><a href="tel:+12505423673" className="inline-flex items-center justify-center rounded-full border-2 border-[#1d52a1] px-7 py-3 text-sm font-bold text-[#1d52a1]">Call 250-542-3673</a></>} />
      <SiteFooter />
    </main>
  );
}
