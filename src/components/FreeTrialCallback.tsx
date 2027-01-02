import CallbackThankYouButton from "@/components/CallbackThankYouButton";
import CallbackBookingLink from "@/components/CallbackBookingLink";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import ConsultationCourseChoices from "@/components/ConsultationCourseChoices";
import { consultationCourses } from "@/data/consultationCourses";
import { useEffect, useRef, useState, type RefObject, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getCaptchaVerification } from "@/lib/captcha";

const fields = [
  { key: "fullName", label: "Full name", type: "text", autoComplete: "name", max: 150 },
  { key: "email", label: "Email address", type: "email", autoComplete: "email", max: 200 },
  { key: "phone", label: "Phone number", type: "tel", autoComplete: "tel", max: 30 },
] as const;
type Field = typeof fields[number]["key"];
const validate = (key: Field, value: string) => {
  if (key === "fullName") return /\p{L}/u.test(value.trim()) ? "" : "Please enter your name.";
  if (key === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address, like name@example.com.";
  return /^\+?[\d\s().-]+$/.test(value.trim()) && value.replace(/\D/g, "").length >= 10 && value.replace(/\D/g, "").length <= 15 ? "" : "Enter a valid phone number with 10–15 digits.";
};

type CallbackContext = {
  sourcePage: string;
  landingPageId: string;
  goal: string;
  description: string;
  note: string;
};
const freeTrialContext: CallbackContext = {
  sourcePage: "/free-trial/", landingPageId: "free-trial", goal: "Free trial callback",
  description: "Leave your details and we’ll contact you about your free trial.",
  note: "Callback requested about a free trial lesson. No appointment has been booked.",
};

export default function FreeTrialCallback({ open, onOpenChange, triggerRef, context = freeTrialContext }: { context?: CallbackContext; triggerRef: RefObject<HTMLButtonElement>; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [values, setValues] = useState({ fullName: "", phone: "", email: "" });
  const [step, setStep] = useState(1);
  const [course, setCourse] = useState("");
  const courseRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const leadId = useRef(crypto.randomUUID());
  const resultRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (open && step === 2) courseRef.current?.focus(); }, [step, open]);
  useEffect(() => { if (sent || error) resultRef.current?.focus(); }, [sent, error]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current || sent) return;
    const next = Object.fromEntries(fields.map(({ key }) => [key, validate(key, values[key])]));
    setErrors(next);
    const invalid = fields.find(({ key }) => next[key]);
    if (invalid) { (event.currentTarget.elements.namedItem(invalid.key) as HTMLElement)?.focus(); return; }
    setError("");
    if (step === 1) { setStep(2); return; }
    if (!consultationCourses.includes(course)) { setError("Choose a course or select Just Searching Now."); return; }
    lock.current = true; setBusy(true);
    try {
      const captcha = await getCaptchaVerification("free_trial_request");
      const { submitFreeTrialLead } = await import("@/lib/leadService");
      const params = new URLSearchParams(window.location.search);
      const param = (key: string) => params.get(key)?.trim().slice(0, 300) || undefined;
      await submitFreeTrialLead({
        ...values, formLocation: "popup", intent: "lesson_plan_request", sourcePage: context.sourcePage, goal: course,
        note: `${context.note} Course interest: ${course}.`,
        marketingConsent, consentTimestamp: new Date().toISOString(), leadId: leadId.current,
        attribution: { landingPageId: context.landingPageId, gclid: param("gclid"), utmSource: param("utm_source"), utmMedium: param("utm_medium"), utmCampaign: param("utm_campaign"), utmContent: param("utm_content"), utmTerm: param("utm_term"), campaign: param("campaign"), adGroup: param("adgroup") },
        captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
    } catch {
      lock.current = false;
      setError("Your request couldn’t be sent. Please try again or call 250-542-3673.");
    } finally { setBusy(false); }
  };
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="free-trial-page trial-callback-dialog" onCloseAutoFocus={event => { event.preventDefault(); triggerRef.current?.focus(); }} onOpenAutoFocus={event => { if (sent) { event.preventDefault(); resultRef.current?.focus(); } else if (step === 2) { event.preventDefault(); courseRef.current?.focus(); } }}>
      <DialogTitle className="pr-6 text-2xl font-black text-[#1d52a1]">{sent ? "Callback request received" : "Book My Free Consultation"}</DialogTitle>
      <DialogDescription>{sent ? "Thank you for contacting Shanaya’s Driving School." : context.description}</DialogDescription>
      {sent ? <><p ref={resultRef} tabIndex={-1} role="status" className="text-sm leading-relaxed">Our team will call you to discuss availability and arrange the next step. No lesson time has been reserved.</p><CallbackThankYouButton sourcePage={context.sourcePage} /></> :
      <form aria-label="Request a callback" noValidate onSubmit={submit} aria-busy={busy}>
        <p className="mb-4 text-sm font-semibold text-slate-600" aria-live="polite">Step {step} of 2</p>
        {step === 1 ? <fieldset disabled={busy} className="trial-fields">
          {fields.map(({ key, label, type, autoComplete, max }) => <div key={key}>
            <label htmlFor={`callback-${key}`}>{label}</label>
            <input id={`callback-${key}`} name={key} type={type} autoComplete={autoComplete} maxLength={max} required value={values[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `callback-${key}-error` : undefined}
              onBlur={() => setErrors(current => ({ ...current, [key]: validate(key, values[key]) }))}
              onChange={event => { const value = event.target.value; setValues(current => ({ ...current, [key]: value })); if (key in errors) setErrors(current => ({ ...current, [key]: validate(key, value) })); }} />
            {errors[key] && <p id={`callback-${key}-error`} role="alert" className="trial-field-error">{errors[key]}</p>}
          </div>)}
        </fieldset> : <ConsultationCourseChoices value={course} onChange={value => { setCourse(value); setError(""); }} disabled={busy} firstInputRef={courseRef} invalid={Boolean(error) && !course} />}
        {error && <p ref={resultRef} tabIndex={-1} role="alert" className="trial-error">{error}</p>}
        {step === 2 && <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy} />}
        <div className="mt-5 flex items-center gap-3">
          {step === 2 && <button type="button" disabled={busy} onClick={() => { setStep(1); setError(""); requestAnimationFrame(() => document.getElementById("callback-fullName")?.focus()); }} className="min-h-12 rounded-full px-4 text-sm font-bold text-[#1d52a1] underline underline-offset-4 disabled:opacity-60">Back</button>}
          <button type="submit" disabled={busy} className="trial-submit !mt-0 flex-1">{busy ? "Sending your request…" : step === 1 ? "Next" : "Book My Free Consultation"}</button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-600">By submitting, you ask us to contact you about this enquiry. No payment details needed. <Link to="/policies/privacy-policy" className="text-[#1d52a1] underline">Privacy policy</Link>.</p>
      <div className="mt-3"><CallbackBookingLink /></div>
      </form>}
    </DialogContent>
  </Dialog>;
}
