import CallbackThankYouButton from "@/components/CallbackThankYouButton";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Phone } from "lucide-react";
import { freeTrialPage as offer, trialTimeOptions, victoriaToday } from "@/data/freeTrialPage";
import { getCaptchaVerification } from "@/lib/captcha";
import type { PaidLeadAttribution } from "@/lib/leadService";

const initialValues = { fullName: "", phone: "", email: "", address: "", city: "", date: "", time: "", notes: "", consent: false };
type TrialValues = typeof initialValues;
type TrialField = keyof TrialValues;
type FieldErrors = Partial<Record<TrialField, string>>;
const validateField = (key: TrialField, values: TrialValues): string => {
  switch (key) {
    case "fullName": return /\p{L}/u.test(values.fullName.trim()) ? "" : "Please enter your name.";
    case "phone": {
      const phone = values.phone.trim();
      const digits = phone.replace(/\D/g, "");
      return /^\+?[\d\s().-]+$/.test(phone) && digits.length >= 10 && digits.length <= 15
        ? "" : "Enter a valid phone number with 10–15 digits.";
    }
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ? "" : "Enter a valid email address, like name@example.com.";
    case "address": return values.address.trim() ? "" : "Please enter your preferred pickup address.";
    case "city": return /\p{L}/u.test(values.city.trim()) ? "" : "Please enter your city or community.";
    case "date": {
      const date = new Date(`${values.date}T12:00:00Z`);
      const valid = /^\d{4}-\d{2}-\d{2}$/.test(values.date) && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === values.date;
      return valid && values.date >= victoriaToday() ? "" : "Choose today or a future date.";
    }
    case "time": return trialTimeOptions.some(time => time === values.time) ? "" : "Please choose your preferred time.";
    case "consent": return values.consent ? "" : "Please agree to be contacted so we can arrange your trial.";
    default: return "";
  }
};
const stepFields: TrialField[][] = [["fullName", "phone", "email"], ["address", "city", "date", "time"], ["notes", "consent"]];
const stepLabels = ["Your details", "Pickup & time", "Review & send"];
const readAttribution = (): PaidLeadAttribution => {
  const params = new URLSearchParams(window.location.search);
  const value = (key: string) => params.get(key)?.trim().slice(0, 300) || undefined;
  return { landingPageId: "free-trial", gclid: value("gclid"), utmSource: value("utm_source"), utmMedium: value("utm_medium"), utmCampaign: value("utm_campaign"), utmContent: value("utm_content"), utmTerm: value("utm_term"), campaign: value("campaign"), adGroup: value("adgroup") };
};

export default function FreeTrialBooking() {
  const [values, setValues] = useState(initialValues);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<TrialField, boolean>>>({});
  const [step, setStep] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const navigated = useRef(false);
  const [attempted, setAttempted] = useState(false);
  const lock = useRef(false);
  const leadId = useRef(typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `trial-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const update = (key: TrialField, value: string | boolean) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key] || attempted) setFieldErrors(current => ({ ...current, [key]: validateField(key, next) }));
  };
  const fieldProps = (key: TrialField) => ({
    id: `trial-${key}`,
    "aria-invalid": Boolean(fieldErrors[key]),
    "aria-describedby": [fieldErrors[key] ? `trial-${key}-error` : "", key === "date" || key === "time" ? "trial-time-help" : ""].filter(Boolean).join(" ") || undefined,
    onBlur: () => {
      setTouched(current => ({ ...current, [key]: true }));
      setFieldErrors(current => ({ ...current, [key]: validateField(key, values) }));
    },
  });
  const fieldError = (key: TrialField) => fieldErrors[key]
    ? <p id={`trial-${key}-error`} className="trial-field-error" role="alert">{fieldErrors[key]}</p>
    : null;
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  const goToStep = (next: number) => {
    navigated.current = true;
    setError("");
    setStep(next);
  };
  useEffect(() => {
    if (!navigated.current) return;
    if (pendingFocus.current) {
      const control = formRef.current?.elements.namedItem(pendingFocus.current);
      if (control instanceof HTMLElement) control.focus({ preventScroll: true });
      pendingFocus.current = null;
    } else headingRef.current?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (card && (card.getBoundingClientRect().bottom > window.innerHeight || card.getBoundingClientRect().top < 104)) {
      card.scrollIntoView?.({ block: "start", behavior: "instant" });
    }
  }, [step]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current || sent) return;
    const errors: FieldErrors = {};
    for (const key of (step < 2 ? stepFields[step] : Object.keys(initialValues) as TrialField[])) {
      const message = validateField(key, values);
      if (message) errors[key] = message;
    }
    setAttempted(true);
    setFieldErrors(errors);
    setError("");
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      const invalidStep = stepFields.findIndex(fields => fields.includes(firstInvalid as TrialField));
      if (invalidStep !== step) {
        pendingFocus.current = firstInvalid;
        goToStep(invalidStep);
      } else {
        const control = event.currentTarget.elements.namedItem(firstInvalid);
        if (control instanceof HTMLElement) control.focus();
      }
      return;
    }
    if (step < 2) { goToStep(step + 1); return; }
    lock.current = true; setBusy(true); setError("");
    try {
      const captcha = await getCaptchaVerification("free_trial_request");
      const { submitFreeTrialLead } = await import("@/lib/leadService");
      await submitFreeTrialLead({
        fullName: values.fullName, phone: values.phone, email: values.email,
        intent: "free_assessment_drive", sourcePage: offer.path,
        goal: "Free 30–60 minute trial lesson", serviceArea: values.city,
        startTiming: `${values.date}; ${values.time}; Victoria, BC time`,
        ontendoAnswers: [{ question: "Contact me to arrange my free trial. I understand the team must confirm the time, pickup and duration.", answer: values.consent ? "Yes" : "No" }],
        pickupAddress: values.address, preferredDate: values.date, preferredTime: values.time,
        note: `Free trial request (30–60 minutes; final time and duration to be confirmed). Pickup: ${values.address.trim()}, ${values.city.trim()}. Preferred: ${values.date}, ${values.time} (Victoria, BC time).${values.notes.trim() ? ` Instructor notes: ${values.notes.trim()}` : ""}`,
        marketingConsent, consentTimestamp: new Date().toISOString(), leadId: leadId.current,
        attribution: readAttribution(),
        captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
    } catch {
      lock.current = false;
      setError("Your request couldn’t be sent. Your details are still here — please try again or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  return (
        <div id="trial-form" ref={cardRef} className="trial-booking trial-compact-booking">
          {sent ? (
            <div ref={successRef} tabIndex={-1} role="status" className="trial-success">
              <CheckCircle2 size={52} strokeWidth={1.5} aria-hidden="true" />
              <p className="trial-eyebrow">Request received</p>
              <h2>You’re one step closer, {values.fullName.trim().split(/\s+/)[0]}.</h2>
              <p>Thanks for choosing Shanaya’s. Our team will contact you by phone or email to confirm your free trial.</p>
              <div className="trial-receipt">
                <p><strong>Your preferred date</strong>{new Date(`${values.date}T12:00:00Z`).toLocaleDateString("en-CA", { dateStyle: "long", timeZone: "UTC" })}</p>
                <p><strong>Your preferred time</strong>{values.time}<small>Victoria, BC time</small></p>
                <p><strong>Requested pickup</strong>{values.address}, {values.city}</p>
              </div>
              <p className="trial-confirm-note">Your time is not reserved yet. We’ll agree on the appointment, pickup point and 30–60 minute duration with you.</p>
              <CallbackThankYouButton sourcePage="/free-trial/" />
              <a href="tel:+12505423673" className="trial-submit">Need to change it? Call us <Phone strokeWidth={1.5} size={18} aria-hidden="true" /></a>
              <Link to="/" className="trial-back">Back to the homepage</Link>
            </div>
          ) : (
            <>
              <nav aria-label="Booking progress" className="trial-progress">
                {stepLabels.map((label, index) => <button type="button" key={label} disabled={busy || index > step} aria-current={index === step ? "step" : undefined} onClick={() => goToStep(index)}><span aria-hidden="true">{index < step ? <Check size={14} /> : index + 1}</span>{label}</button>)}
              </nav>
              <div className="trial-form-heading"><h2 ref={headingRef} tabIndex={-1}>{["Let’s start with you", "Where and when?", "Check your trial request"][step]}</h2><p>{["Enter your details to start your free trial request.", "Choose your pickup point and preferred time.", "Review your details before sending your request."][step]}</p></div>
              <form ref={formRef} noValidate onSubmit={submit} aria-label="Request a free trial lesson" aria-busy={busy}>
                <fieldset disabled={busy} className="trial-fields">
                  <legend className="sr-only">{stepLabels[step]}</legend>
                  {step === 0 && <>
                  <div><label htmlFor="trial-fullName">Full name</label><input {...fieldProps("fullName")} name="fullName" autoComplete="name" required maxLength={150} value={values.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Your first and last name" />{fieldError("fullName")}</div>
                  <div className="trial-pair">
                    <div><label htmlFor="trial-phone">Phone number</label><input {...fieldProps("phone")} name="phone" type="tel" autoComplete="tel" required maxLength={30} value={values.phone} onChange={e => update("phone", e.target.value)} placeholder="250 555 0123" />{fieldError("phone")}</div>
                    <div><label htmlFor="trial-email">Email address</label><input {...fieldProps("email")} name="email" type="email" autoComplete="email" required maxLength={200} value={values.email} onChange={e => update("email", e.target.value)} placeholder="you@example.com" />{fieldError("email")}</div>
                  </div>
                  </>}
                  {step === 1 && <>
                  <div className="trial-pair trial-location-pair"><div><label htmlFor="trial-address">Preferred pickup address</label><input {...fieldProps("address")} name="address" autoComplete="street-address" required maxLength={200} value={values.address} onChange={e => update("address", e.target.value)} placeholder="Street address, including unit if applicable" />{fieldError("address")}</div>
                  <div><label htmlFor="trial-city">City or community</label><input {...fieldProps("city")} name="city" autoComplete="address-level2" required maxLength={80} value={values.city} onChange={e => update("city", e.target.value)} placeholder="e.g. Langford, Victoria or Colwood" />{fieldError("city")}</div></div>
                  <div className="trial-pair">
                    <div><label htmlFor="trial-date">Preferred date</label><input {...fieldProps("date")} name="date" type="date" min={victoriaToday()} required value={values.date} onChange={e => update("date", e.target.value)} />{fieldError("date")}</div>
                    <div><label htmlFor="trial-time">Preferred time</label><select {...fieldProps("time")} name="time" required value={values.time} onChange={e => update("time", e.target.value)}><option value="">Choose a time</option>{trialTimeOptions.map(time => <option key={time}>{time}</option>)}</select>{fieldError("time")}</div>
                  </div>
                  <p id="trial-time-help" className="trial-field-help">Victoria, BC time. We’ll confirm availability.</p>
                  </>}
                  {step === 2 && <>
                  <div className="trial-summary">
                    <div><p><strong>{values.fullName}</strong><span>{values.phone} · {values.email}</span></p><button type="button" onClick={() => goToStep(0)} aria-label="Edit contact details">Edit</button></div>
                    <div><p><strong>{values.address}, {values.city}</strong><span>{values.date} · {values.time}</span></p><button type="button" onClick={() => goToStep(1)} aria-label="Edit pickup and time">Edit</button></div>
                  </div>
                  <details className="trial-notes"><summary>Add a note for your instructor (optional)</summary><label>Anything your instructor should know? <span className="trial-optional">Optional</span><textarea name="notes" rows={2} maxLength={1000} value={values.notes} onChange={e => update("notes", e.target.value)} placeholder="Experience, concerns or anything we should know" /></label></details>
                  <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy} />
                  <div><label className="trial-consent"><input {...fieldProps("consent")} name="consent" type="checkbox" required checked={values.consent} onChange={e => update("consent", e.target.checked)} /><span>Contact me to arrange my free trial. I understand the team must confirm the time, pickup and duration. <Link to="/policies/privacy-policy" target="_blank" rel="noreferrer">Privacy policy</Link></span></label>{fieldError("consent")}</div>
                  </>}
                </fieldset>
                {error ? <p ref={errorRef} tabIndex={-1} role="alert" className="trial-error">{error}</p> : null}
                <div className="trial-form-actions">
                  {step > 0 && <button type="button" disabled={busy} className="trial-previous" onClick={() => goToStep(step - 1)}>Back</button>}
                  <button type="submit" disabled={busy} className="trial-submit">{busy ? "Sending your request…" : step === 0 ? "Next: pickup & time" : step === 1 ? "Next: review" : "Request my free trial"}<ArrowRight strokeWidth={1.5} size={18} aria-hidden="true" /></button>
                </div>
                <p className="trial-no-payment"><Check size={18} aria-hidden="true" /> Free trial · No payment details</p>
              </form>
            </>
          )}
        </div>
  );
}
