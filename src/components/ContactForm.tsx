import CallbackThankYouButton from "@/components/CallbackThankYouButton";
import CallbackBookingLink from "@/components/CallbackBookingLink";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import { bookingEnquiryContext } from "@/lib/bookingEnquiryContext";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { getCaptchaVerification } from "@/lib/captcha";

import { consultationCourses as courseOptions } from "@/data/consultationCourses";
const initialValues = { fullName: "", email: "", phone: "", course: "" };
type Field = keyof typeof initialValues;
type Errors = Partial<Record<Field, string>>;
const fields: { name: Field; label: string; autoComplete?: string; type?: string; maxLength: number; optional?: boolean }[] = [
  { name: "fullName", label: "Full name", autoComplete: "name", maxLength: 120 },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", maxLength: 200 },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", maxLength: 30 },
];
const fieldClass = "mt-2 min-h-[44px] w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[16px] font-normal text-slate-900 focus:border-[#1d52a1] focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50";

type ContactTracking = { landingPageId?: string; landingVariant?: string };

function ContactFormFields({ sourcePage, stacked, landingPageId, landingVariant }: { sourcePage: string; stacked: boolean } & ContactTracking) {
  const id = useId();
  const { search } = useLocation();
  const context = bookingEnquiryContext(sourcePage, search);
  const [values, setValues] = useState(() => ({ ...initialValues, course: context.selectedCourse }));
  useEffect(() => {
    if (context.selectedCourse) setValues(current => current.course ? current : { ...current, course: context.selectedCourse });
  }, [context.selectedCourse]);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const lock = useRef(false);
  const leadId = useRef("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLParagraphElement>(null);
  const courseRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (step === 2) courseRef.current?.focus(); }, [step]);

  useEffect(() => { if (Object.keys(errors).length) summaryRef.current?.focus(); }, [errors]);
  useEffect(() => { if (sent) statusRef.current?.focus(); }, [sent]);
  useEffect(() => { if (failure) failureRef.current?.focus(); }, [failure]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;
    const next: Errors = {};
    if (!values.fullName.trim()) next.fullName = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (!/^\+?[\d\s().-]+$/.test(values.phone.trim()) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g, ""))) next.phone = "Enter a phone number with 10–15 digits.";
    if (step === 2 && !courseOptions.includes(values.course)) next.course = "Choose a course or select Just Searching Now.";
    setErrors(next);
    setFailure("");
    if (Object.keys(next).length) return;
    if (step === 1) { setStep(2); return; }
    lock.current = true;
    setBusy(true);
    try {
      if (!leadId.current) leadId.current = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `contact-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const captcha = await getCaptchaVerification("contact_form_submit");
      const { submitContactLead } = await import("@/lib/leadService");
      await submitContactLead({
        fullName: values.fullName.trim(),
        email: values.email.trim(), phone: values.phone.trim(),
        message: `Free consultation requested. Course interest: ${values.course}.${context.message}`,
        marketingConsent,
        sourcePage, leadId: leadId.current, landingPageId, landingVariant,
        captchaProvider: captcha.provider ?? undefined,
        captchaToken: captcha.token ?? undefined,
        captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
    } catch {
      lock.current = false;
      setFailure("Your request could not be sent. Your details are still here. Please try again, or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  if (sent) return (
    <div ref={statusRef} role="status" tabIndex={-1} className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-300">
      <h3 className="text-2xl font-bold">Thanks, we got your consultation request.</h3>
      <p className="mt-3 leading-relaxed">Our team will contact you to arrange your free consultation. Your request does not confirm a lesson booking.</p>
      <CallbackThankYouButton sourcePage={sourcePage} />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate aria-label="Contact our team" aria-busy={busy} className="space-y-3">
      <p className="text-sm font-semibold text-slate-600" aria-live="polite">Step {step} of 2</p>
      {Object.keys(errors).length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 focus:outline-none focus:ring-2 focus:ring-red-300">
          <p className="font-bold">Please check these details:</p>
          <ul className="mt-2 list-inside list-disc">
            {fields.filter(field => errors[field.name]).map(field => <li key={field.name}><a className="underline" href={`#${id}-${field.name}`} onClick={event => { event.preventDefault(); document.getElementById(`${id}-${field.name}`)?.focus(); }}>{errors[field.name]}</a></li>)}
            {errors.course && <li><a className="underline" href={`#${id}-course-0`} onClick={event => { event.preventDefault(); courseRef.current?.focus(); }}>{errors.course}</a></li>}
          </ul>
        </div>
      )}
      {step === 1 ? <div className={`grid items-start gap-3 ${stacked ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_auto]"}`}>
        {fields.map(field => {
          const props = {
            id: `${id}-${field.name}`, name: field.name, required: !field.optional,
            maxLength: field.maxLength, disabled: busy, value: values[field.name],
            "aria-invalid": Boolean(errors[field.name]),
            "aria-describedby": errors[field.name] ? `${id}-${field.name}-error` : undefined,
            className: fieldClass,
            onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues(current => ({ ...current, [field.name]: event.target.value })),
          };
          return <div key={field.name} className="min-w-0">
            <label htmlFor={props.id} className="text-sm font-semibold text-slate-800">{field.label}</label>
            <input {...props} type={field.type ?? "text"} autoComplete={field.autoComplete} />
            {errors[field.name] && <p id={`${id}-${field.name}-error`} className="mt-2 text-sm text-red-700">{errors[field.name]}</p>}
          </div>;
        })}
        <button type="submit" className="min-h-[44px] w-full rounded-full bg-[#1d52a1] px-8 py-3 text-base font-bold text-white transition-colors hover:bg-[#164281] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] sm:w-auto sm:mt-7">Next</button>
      </div> : <>
        <fieldset disabled={busy} aria-describedby={errors.course ? `${id}-course-error` : undefined}>
          <legend className="text-lg font-semibold text-slate-900">Which course do you want to enrol in?</legend>
          <div className={`mt-3 grid gap-2 ${stacked ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {courseOptions.map((course, index) => <label key={course} className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium text-slate-900 ${values.course === course ? "border-[#1d52a1] bg-blue-50" : "border-slate-300 bg-white"}`}>
              <input ref={index === 0 ? courseRef : undefined} id={`${id}-course-${index}`} type="radio" name="course" value={course} required checked={values.course === course} onChange={() => { setValues(current => ({ ...current, course })); setErrors({}); }} aria-invalid={Boolean(errors.course)} aria-describedby={errors.course ? `${id}-course-error` : undefined} className="h-4 w-4 shrink-0 accent-[#1d52a1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]" />
              {course}
            </label>)}
          </div>
          {errors.course && <p id={`${id}-course-error`} className="mt-2 text-sm text-red-700">{errors.course}</p>}
        </fieldset>
        <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" disabled={busy} onClick={() => { setStep(1); setErrors({}); setFailure(""); requestAnimationFrame(() => document.getElementById(`${id}-fullName`)?.focus()); }} className="min-h-[44px] rounded-full px-5 py-3 text-sm font-semibold text-[#1d52a1] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60">Back</button>
          <button type="submit" disabled={busy} className="min-h-[48px] rounded-full bg-[#1d52a1] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#164281] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] disabled:cursor-wait disabled:opacity-60">{busy ? "Sending…" : "Book My Free Consultation"}</button>
        </div>
      </>}
      <p className="text-sm leading-relaxed text-slate-600">By submitting your consultation request, you ask us to contact you about your enquiry. <Link to="/policies/privacy-policy" className="font-medium text-[#1d52a1] underline underline-offset-4">Privacy policy</Link>.</p>
      {failure && <p ref={failureRef} tabIndex={-1} role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{failure}</p>}

    <div className="mt-3"><CallbackBookingLink /></div>
      </form>
  );
}

export default function ContactForm({ stacked = false, ...tracking }: { stacked?: boolean } & ContactTracking) {
  const { pathname } = useLocation();
  return <ContactFormFields key={pathname} sourcePage={pathname} stacked={stacked} {...tracking} />;
}
