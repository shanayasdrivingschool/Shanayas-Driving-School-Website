import CallbackThankYouButton from "@/components/CallbackThankYouButton";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { partnershipOrganisationTypes, partnershipInterests } from "@/data/partnershipsPage";
import { getCaptchaVerification } from "@/lib/captcha";
import { pushLandingFormStart } from "@/lib/analytics";

const initial = { organisation: "", organisationType: "", interest: "", fullName: "", email: "", phone: "", message: "", consent: false };
type Values = typeof initial;
type Field = keyof Values;
const fieldClass = "mt-2 min-h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 focus:border-[#1d52a1] focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50";
const validate = (values: Values) => {
  const errors: Partial<Record<Field, string>> = {};
  if (!values.organisation.trim()) errors.organisation = "Enter your organisation’s name.";
  if (!partnershipOrganisationTypes.includes(values.organisationType)) errors.organisationType = "Choose your organisation type.";
  if (!partnershipInterests.includes(values.interest)) errors.interest = "Choose an interest, or explore the options.";
  if (!/\p{L}/u.test(values.fullName.trim())) errors.fullName = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (values.phone.trim() && (!/^\+?[\d\s().-]+$/.test(values.phone.trim()) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g, "")))) errors.phone = "Enter a valid phone number, or leave this blank.";
  if (!values.consent) errors.consent = "Please agree to be contacted about your enquiry.";
  return errors;
};

export default function PartnershipEnquiryForm() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const lock = useRef(false);
  const started = useRef(false);
  const leadId = useRef("");
  const successRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);
  useEffect(() => { if (failure) failureRef.current?.focus(); }, [failure]);
  const update = (key: Field, value: string | boolean) => {
    if (!started.current) {
      started.current = true;
      pushLandingFormStart({ landingPageId: "partnerships", sourcePage: "/partnerships", contentGroup: "partnerships", funnel: "partnership_enquiry" });
    }
    const next = { ...values, [key]: value };
    setValues(next);
    if (errors[key]) setErrors(current => ({ ...current, [key]: validate(next)[key] }));
  };
  const inputProps = (key: Field) => ({ id: `partner-${key}`, name: key, "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `partner-${key}-error` : undefined });
  const errorFor = (key: Field) => errors[key] ? <p id={`partner-${key}-error`} className="mt-2 text-sm text-red-700" role="alert">{errors[key]}</p> : null;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current || sent) return;
    const problems = validate(values);setErrors(problems);setFailure("");
    const first = Object.keys(problems)[0];
    if (first) { (event.currentTarget.elements.namedItem(first) as HTMLElement)?.focus();return; }
    lock.current = true;setBusy(true);
    if (!leadId.current) leadId.current = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `partner-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      const captcha = await getCaptchaVerification("partnership_enquiry");
      const { submitPartnershipLead } = await import("@/lib/leadService");
      await submitPartnershipLead({ ...values, marketingConsent, consentTimestamp: new Date().toISOString(), leadId: leadId.current, captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined });
      setSent(true);
    } catch {
      lock.current = false;
      setFailure("Your enquiry couldn’t be sent. Your details are still here — please try again, or call 250-542-3673.");
    } finally { setBusy(false); }
  };
  if (sent) return <div ref={successRef} tabIndex={-1} role="status" className="rounded-2xl border border-blue-200 bg-blue-50 p-7 outline-none sm:p-10"><CheckCircle2 className="h-10 w-10 text-[#1d52a1]" aria-hidden="true" /><h3 className="mt-5 text-2xl font-bold text-slate-900">Your partnership enquiry is with us.</h3><p className="mt-4 text-base leading-7 text-slate-700">Thank you. Our team will follow up using the contact details you provided to discuss your organisation and the next step.</p><p className="mt-4 text-sm leading-6 text-slate-600">This is an enquiry, not a confirmed partnership or lesson booking.</p><CallbackThankYouButton sourcePage="/partnerships/" /><a href="tel:+12505423673" className="mt-6 inline-flex min-h-11 items-center font-bold text-[#1d52a1] underline underline-offset-4">Call 250-542-3673</a></div>;
  return <form onSubmit={submit} noValidate aria-label="Partnership enquiry" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <h3 className="text-2xl font-bold text-slate-900">Start the conversation</h3><p className="mt-3 text-sm leading-6 text-slate-600">Fields marked optional can be left blank. No payment or commitment is needed.</p>
    <fieldset disabled={busy} className="mt-6 grid min-w-0 gap-5 [&>div]:min-w-0 sm:grid-cols-2">
      <legend className="sr-only">Your organisation and contact details</legend>
      <div className="sm:col-span-2"><label htmlFor="partner-organisation" className="font-semibold text-slate-800">Organisation name</label><input {...inputProps("organisation")} className={fieldClass} autoComplete="organization" maxLength={160} required value={values.organisation} onChange={e=>update("organisation",e.target.value)} />{errorFor("organisation")}</div>
      <div><label htmlFor="partner-organisationType" className="font-semibold text-slate-800">Organisation type</label><select {...inputProps("organisationType")} className={fieldClass} required value={values.organisationType} onChange={e=>update("organisationType",e.target.value)}><option value="">Choose a type</option>{partnershipOrganisationTypes.map(option=><option key={option}>{option}</option>)}</select>{errorFor("organisationType")}</div>
      <div><label htmlFor="partner-interest" className="font-semibold text-slate-800">Partnership interest</label><select {...inputProps("interest")} className={fieldClass} required value={values.interest} onChange={e=>update("interest",e.target.value)}><option value="">Choose an interest</option>{partnershipInterests.map(option=><option key={option}>{option}</option>)}</select>{errorFor("interest")}</div>
      <div><label htmlFor="partner-fullName" className="font-semibold text-slate-800">Your name</label><input {...inputProps("fullName")} className={fieldClass} autoComplete="name" maxLength={120} required value={values.fullName} onChange={e=>update("fullName",e.target.value)} />{errorFor("fullName")}</div>
      <div><label htmlFor="partner-email" className="font-semibold text-slate-800">Email address</label><input {...inputProps("email")} className={fieldClass} type="email" autoComplete="email" maxLength={200} required value={values.email} onChange={e=>update("email",e.target.value)} />{errorFor("email")}</div>
      <div className="sm:col-span-2"><label htmlFor="partner-phone" className="font-semibold text-slate-800">Phone number <span className="font-normal text-slate-500">(optional)</span></label><input {...inputProps("phone")} className={fieldClass} type="tel" autoComplete="tel" maxLength={40} value={values.phone} onChange={e=>update("phone",e.target.value)} />{errorFor("phone")}</div>
      <div className="sm:col-span-2"><label htmlFor="partner-message" className="font-semibold text-slate-800">What would you like to explore? <span className="font-normal text-slate-500">(optional)</span></label><textarea {...inputProps("message")} className={`${fieldClass} resize-y`} rows={3} maxLength={2000} value={values.message} onChange={e=>update("message",e.target.value)} aria-describedby="partner-message-help" /><p id="partner-message-help" className="mt-2 text-sm leading-6 text-slate-500">Your location, audience and goals are helpful. Please leave out student or client personal information.</p></div>
      <div className="sm:col-span-2"><label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-600"><input {...inputProps("consent")} type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#1d52a1]" required checked={values.consent} onChange={e=>update("consent",e.target.checked)} /><span>I agree that Shanaya’s Driving School may contact me about this partnership enquiry.</span></label>{errorFor("consent")}<p className="mt-3 text-sm leading-6 text-slate-500">Your details are used to respond to this enquiry. <a href="/policies/privacy-policy/" className="text-[#1d52a1] underline underline-offset-4">Privacy Policy</a></p></div>
      <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy} className="sm:col-span-2" />
      <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c91d23] px-6 py-3 font-bold text-white hover:bg-[#ac191f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] disabled:cursor-wait disabled:opacity-60 sm:col-span-2">{busy ? "Sending your enquiry…" : "Send partnership enquiry"}<ArrowRight size={18} aria-hidden="true" /></button>
    </fieldset>
    {failure ? <p ref={failureRef} tabIndex={-1} role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-sm leading-6 text-red-800">{failure}</p> : null}
  </form>;
}
