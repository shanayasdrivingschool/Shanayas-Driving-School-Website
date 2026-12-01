import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Clock3, MapPin, Phone } from "lucide-react";
import { freeTrialPage as offer, trialTimeOptions, victoriaToday } from "@/data/freeTrialPage";
import { getCaptchaVerification } from "@/lib/captcha";
import { pushLeadConversion } from "@/lib/analytics";
import type { PaidLeadAttribution } from "@/lib/leadService";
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
    <main className="trial-page">
      <header className="trial-header">
        <Link to="/" aria-label="Shanaya’s Driving School home"><img src="/logos/Driving%20School%20Logo%20Horizontal.png" width="210" height="65" alt="Shanaya’s Driving School" /></Link>
        <a href="tel:+12505423673" className="trial-phone"><Phone size={17} aria-hidden="true" /><span>250-542-3673</span></a>
      </header>
      <section className="trial-hero" aria-labelledby="trial-title">
        <div className="trial-story">
          <p className="trial-eyebrow"><span /> YOUR NEXT CHAPTER, BEHIND THE WHEEL</p>
          <h1 id="trial-title">Your first drive<br />starts with a <em>free trial.</em></h1>
          <p className="trial-intro">{offer.intro}</p>
          <div className="trial-offer"><Clock3 size={23} aria-hidden="true" /><div><strong>30–60 minutes. A chance to get started.</strong><p>Duration confirmed with your instructor.</p></div></div>
          <a href="#trial-form" className="trial-mobile-cta">Request my free trial <ArrowRight size={19} aria-hidden="true" /></a>
          <figure className="trial-photo">
            <img src={offer.image} srcSet="/vehicles/school-car-parked-480-4b901a5c95.webp 480w, /vehicles/school-car-parked-960-16053d4845.webp 960w, /vehicles/school-car-parked-1280-89d295d67d.webp 1280w" sizes="(min-width: 1000px) 520px, 100vw" width="960" height="540" decoding="async" alt="Shanaya’s branded driving-school car parked outdoors" />
            <figcaption><MapPin size={16} aria-hidden="true" /> Victoria &amp; the Westshore <span>Let’s find your starting point.</span></figcaption>
          </figure>
          <p className="trial-duration">{offer.duration}</p>
        </div>
        <div id="trial-form" className="trial-booking">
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
              <div className="trial-form-heading"><span className="trial-ticket">YOUR FREE TRIAL</span><h2>Let’s make room<br />for your first drive.</h2><p>Tell us what works for you. We’ll be in touch to confirm the details.</p></div>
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
      </section>
      <section className="trial-how" aria-labelledby="trial-how-title">
        <div className="trial-section-heading"><p className="trial-eyebrow">A SIMPLE START</p><h2 id="trial-how-title">From “maybe” to your first lesson.</h2></div>
        <ol>{offer.steps.map((step, index) => <li key={step.title}><span className="trial-step-number">0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>
      <section className="trial-faq" aria-labelledby="trial-faq-title"><div><p className="trial-eyebrow">BEFORE YOU START</p><h2 id="trial-faq-title">A few things<br />you might wonder.</h2><a href="tel:+12505423673">We’re here to help: 250-542-3673</a></div><div>{offer.faqs.map(faq => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>
      <footer className="trial-footer"><p>Shanaya’s Driving School<br /><span>Victoria &amp; the Westshore, British Columbia</span></p><nav aria-label="Trial page links"><Link to="/locations/langford/">Langford Campus</Link><Link to="/locations/victoria-james-bay/">Victoria Campus</Link><Link to="/policies/student-service-and-road-test-policy">Lesson &amp; pickup policy</Link><Link to="/policies/privacy-policy">Privacy</Link></nav></footer>
    </main>
  );
}
