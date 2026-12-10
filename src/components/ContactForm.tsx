import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { getCaptchaVerification } from "@/lib/captcha";

const initialValues = { fullName: "", email: "", phone: "", message: "" };
type Field = keyof typeof initialValues;
type Errors = Partial<Record<Field, string>>;
const fields: { name: Field; label: string; autoComplete?: string; type?: string; maxLength: number; optional?: boolean }[] = [
  { name: "fullName", label: "Name", autoComplete: "name", maxLength: 120 },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", maxLength: 200 },
  { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel", maxLength: 30, optional: true },
];
const fieldClass = "mt-2 min-h-[44px] w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-[16px] font-normal text-slate-900 focus:border-[#1d52a1] focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50";

function ContactFormFields({ sourcePage, stacked }: { sourcePage: string; stacked: boolean }) {
  const id = useId();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const lock = useRef(false);
  const leadId = useRef("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const failureRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => { if (Object.keys(errors).length) summaryRef.current?.focus(); }, [errors]);
  useEffect(() => { if (sent) statusRef.current?.focus(); }, [sent]);
  useEffect(() => { if (failure) failureRef.current?.focus(); }, [failure]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;
    const next: Errors = {};
    if (!values.fullName.trim()) next.fullName = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (values.phone.trim() && (!/^\+?[\d\s().-]+$/.test(values.phone.trim()) || !/^\d{10,15}$/.test(values.phone.replace(/\D/g, "")))) next.phone = "Enter a valid phone number, or leave this blank.";
    setErrors(next);
    setFailure("");
    if (Object.keys(next).length) return;
    lock.current = true;
    setBusy(true);
    try {
      if (!leadId.current) leadId.current = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `contact-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const captcha = await getCaptchaVerification("contact_form_submit");
      const { submitContactLead } = await import("@/lib/leadService");
      await submitContactLead({
        fullName: values.fullName.trim(),
        email: values.email.trim(), phone: values.phone.trim(), message: values.message.trim(),
        sourcePage, leadId: leadId.current,
        captchaProvider: captcha.provider ?? undefined,
        captchaToken: captcha.token ?? undefined,
        captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
    } catch {
      lock.current = false;
      setFailure("Your message could not be sent. Your details are still here. Please try again, or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  if (sent) return (
    <div ref={statusRef} role="status" tabIndex={-1} className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-300">
      <h3 className="text-2xl font-bold">Thanks, we got your message.</h3>
      <p className="mt-3 leading-relaxed">Our team will contact you about your enquiry. Sending a message does not confirm a lesson booking.</p>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate aria-label="Contact our team" aria-busy={busy} className="space-y-3">
      {Object.keys(errors).length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 focus:outline-none focus:ring-2 focus:ring-red-300">
          <p className="font-bold">Please check these details:</p>
          <ul className="mt-2 list-inside list-disc">
            {fields.filter(field => errors[field.name]).map(field => <li key={field.name}><a className="underline" href={`#${id}-${field.name}`} onClick={event => { event.preventDefault(); document.getElementById(`${id}-${field.name}`)?.focus(); }}>{errors[field.name]}</a></li>)}
          </ul>
        </div>
      )}
      <div className={`grid items-start gap-3 ${stacked ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_auto]"}`}>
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
        <button type="submit" disabled={busy} className="min-h-[44px] w-full rounded-full bg-[#1d52a1] px-8 py-3 text-base font-bold text-white transition-colors hover:bg-[#164281] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1] disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:mt-7">{busy ? "Sending…" : "Contact me"}</button>
      </div>
      <details className="text-sm text-slate-600">
        <summary className="min-h-[44px] cursor-pointer py-3 font-medium text-[#1d52a1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Add a message (optional)</summary>
        <label htmlFor={`${id}-message`} className="sr-only">Message (optional)</label>
        <textarea id={`${id}-message`} name="message" rows={2} maxLength={1000} disabled={busy} value={values.message} onChange={event => setValues(current => ({ ...current, message: event.target.value }))} className={fieldClass} placeholder="Your location, lesson goals or question" />
      </details>
      <p className="text-sm leading-relaxed text-slate-600">By submitting, you ask us to contact you about your enquiry. <Link to="/policies/privacy-policy" className="font-medium text-[#1d52a1] underline underline-offset-4">Privacy policy</Link>.</p>
      {failure && <p ref={failureRef} tabIndex={-1} role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{failure}</p>}

    </form>
  );
}

export default function ContactForm({ stacked = false }: { stacked?: boolean }) {
  const { pathname } = useLocation();
  return <ContactFormFields key={pathname} sourcePage={pathname} stacked={stacked} />;
}
