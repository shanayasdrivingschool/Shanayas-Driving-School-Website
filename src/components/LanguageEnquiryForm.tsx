import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { multilingualPage } from "@/data/multilingualPage";
import { pushLandingFormStart, pushLeadConversion } from "@/lib/analytics";

const initial = { fullName: "", phone: "", email: "", language: "", area: "", message: "" };
type Field = keyof typeof initial;
const context = { landingPageId: "multilingual-driving-lessons", sourcePage: "/multilingual-driving-lessons/", contentGroup: "language_support", funnel: "lesson_plan_request" };
const fieldClass = "mt-2 min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-[#1d52a1] focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50";

type Props = { language?: string; onLanguageChange?: (language: string) => void; onStatusChange?: (locked: boolean) => void };

export default function LanguageEnquiryForm({ language, onLanguageChange, onStatusChange }: Props = {}) {
  const [localValues, setValues] = useState(initial);
  const values = { ...localValues, language: language ?? localValues.language };
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const locked = useRef(false);
  const started = useRef(false);
  const leadId = useRef("");
  const resultRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLParagraphElement>(null);
  const optionalRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (sent) resultRef.current?.focus(); }, [sent]);
  useEffect(() => { if (failure) failureRef.current?.focus(); }, [failure]);

  useEffect(() => { onStatusChange?.(busy || sent); }, [busy, sent, onStatusChange]);
  useEffect(() => {
    if (!language?.trim()) return;
    setErrors(current => current.language ? { ...current, language: undefined } : current);
    if (!started.current) { started.current = true; pushLandingFormStart(context); }
  }, [language]);

  const update = (field: Field, value: string) => {
    if (!started.current) { started.current = true; pushLandingFormStart(context); }
    setValues(current => ({ ...current, [field]: value }));
    if (field === "language") onLanguageChange?.(value);
    setErrors(current => ({ ...current, [field]: undefined }));
  };
  const props = (field: Field) => ({
    id: `language-${field}`, name: field, value: values[field],
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `language-${field}-error` : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(field, event.target.value),
    className: fieldClass,
  });
  const error = (field: Field) => errors[field] ? <p id={`language-${field}-error`} className="mt-2 text-sm text-red-700" role="alert">{errors[field]}</p> : null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (locked.current || sent) return;
    const next: Partial<Record<Field, string>> = {};
    if (!values.language.trim()) next.language = "Tell us which language you prefer.";
    if (!/\p{L}/u.test(values.fullName.trim())) next.fullName = "Enter your name.";
    if (!/^\+?[\d\s().-]+$/.test(values.phone.trim()) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g, ""))) next.phone = "Enter a phone number with 10–15 digits.";
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a valid email address, or leave it blank.";
    setErrors(next); setFailure("");
    const first = Object.keys(next)[0];
    if (first) {
      if (first === "email" && optionalRef.current) optionalRef.current.open = true;
      (event.currentTarget.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    locked.current = true; setBusy(true);
    if (!leadId.current) leadId.current = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `language-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      const { getCaptchaVerification } = await import("@/lib/captcha");
      const captcha = await getCaptchaVerification("language_support_enquiry");
      const { submitFreeTrialLead } = await import("@/lib/leadService");
      await submitFreeTrialLead({
        fullName: values.fullName, phone: values.phone, email: values.email,
        intent: "lesson_plan_request", sourcePage: context.sourcePage,
        goal: `Language support: ${values.language.trim()}`,
        note: `Preferred language: ${values.language.trim()}. Learning preferences: ${values.message.trim() || "Not specified"}.`,
        serviceArea: values.area, marketingConsent: false, consentTimestamp: new Date().toISOString(),
        leadId: leadId.current, attribution: { landingPageId: context.landingPageId },
        captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
      pushLeadConversion({ intent: "lesson_plan_request", sourcePage: context.sourcePage, emailProvided: Boolean(values.email.trim()), leadId: leadId.current, landingPageId: context.landingPageId });
    } catch {
      locked.current = false;
      setFailure("Your request couldn’t be sent. Your details are still here. Please try again, or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  if (sent) return <div ref={resultRef} tabIndex={-1} role="status" className="language-form outline-none">
    <p className="text-sm font-bold uppercase tracking-widest text-[#1d52a1]">Request received</p>
    <h3 className="mt-4 text-3xl font-bold text-[#17354a]">Let’s talk about your lessons.</h3>
    <p className="mt-5 leading-7 text-slate-600">Thank you for sharing your preferred language. We’ll contact you to discuss available support and the next step.</p>
    <p className="mt-4 text-sm leading-6 text-slate-600">Your request is not a confirmed lesson booking.</p>
    <a href="tel:+12505423673" className="mt-6 inline-flex min-h-11 items-center font-bold text-[#1d52a1] underline">Call 250-542-3673</a>
  </div>;

  return <form onSubmit={submit} noValidate method="post" aria-label="Language support enquiry" aria-busy={busy} className="language-form">
    <p className="language-form-kicker">Let’s find your next step</p>
    <h2 id="language-enquiry-title">Your language.<br />Your driving lessons.</h2>
    <p className="language-form-intro">Share a few details. We’ll confirm language availability and lesson options before you book.</p>
    <fieldset disabled={busy} className="mt-7 grid min-w-0 gap-5 sm:grid-cols-2 [&>div]:min-w-0">
      <legend className="sr-only">Your language preference and contact details</legend>
      <div className="sm:col-span-2"><label htmlFor="language-language" className="font-semibold text-slate-800">Preferred language</label><input {...props("language")} dir="auto" list="lesson-language-options" required maxLength={80} autoComplete="off" placeholder="Choose or type a language" /><datalist id="lesson-language-options">{multilingualPage.languages.map(language=><option key={language} value={language} />)}</datalist>{error("language")}</div>
      <div><label htmlFor="language-fullName" className="font-semibold text-slate-800">Your name</label><input {...props("fullName")} dir="auto" required maxLength={120} autoComplete="name" />{error("fullName")}</div>
      <div><label htmlFor="language-phone" className="font-semibold text-slate-800">Phone number</label><input {...props("phone")} required type="tel" maxLength={30} autoComplete="tel" />{error("phone")}</div>
      <div className="sm:col-span-2"><label htmlFor="language-area" className="font-semibold text-slate-800">City or neighbourhood <span className="text-sm font-normal text-slate-500">(optional)</span></label><input {...props("area")} maxLength={120} autoComplete="address-level2" /></div>
      <details ref={optionalRef} className="language-form-optional"><summary>Add email or learning preferences (optional)</summary><div className="language-optional-fields">
      <div><label htmlFor="language-email" className="font-semibold text-slate-800">Email <span className="text-sm font-normal text-slate-500">(optional)</span></label><input {...props("email")} type="email" maxLength={200} autoComplete="email" />{error("email")}</div>
      <div><label htmlFor="language-message" className="font-semibold text-slate-800">What would help you learn? <span className="text-sm font-normal text-slate-500">(optional)</span></label><textarea {...props("message")} dir="auto" rows={3} maxLength={1200} placeholder="Your experience, lesson goals or preferred times" /></div>
      </div></details>
      <p className="language-consent sm:col-span-2">By sending this request, you ask Shanaya’s Driving School to contact you about language support and lessons. <a href="/policies/privacy-policy/" className="text-[#1d52a1] underline underline-offset-4">Privacy policy</a>.</p>
      <button type="submit" className="language-submit min-h-[52px] rounded-full bg-[#c3232b] px-6 py-4 font-bold text-white transition-colors hover:bg-[#a51b23] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] disabled:cursor-wait disabled:opacity-60 sm:col-span-2">{busy ? "Sending your request…" : "Enquire about lessons"}{!busy && <span aria-hidden="true">→</span>}</button>
    </fieldset>
    <p className="language-form-reassurance">No payment to enquire. No lesson reserved yet.</p>
    {failure ? <p ref={failureRef} tabIndex={-1} role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800">{failure}</p> : null}
  </form>;
}
