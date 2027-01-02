import CallbackThankYouButton from "@/components/CallbackThankYouButton";
import CallbackBookingLink from "@/components/CallbackBookingLink";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import { readPaidLandingAttribution } from "@/lib/paidLandingAttribution";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { roadTestLocationOptions } from "@/data/serviceLocations";
import { isRoadTestService, readBookingLocation, rememberBookingLocation, roadTestServices, type RoadTestServiceId } from "@/lib/roadTestBooking";
import { getCaptchaVerification } from "@/lib/captcha";

const enquiryAreas = [...roadTestLocationOptions, { id: "esquimalt", name: "Esquimalt" }, { id: "oak-bay", name: "Oak Bay" }, { id: "view-royal", name: "View Royal" }];
const fieldClass = "mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-300";
const buttonClass = "min-h-12 rounded-full bg-[#C91F24] px-6 py-3 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-60";
const validPhone = (value: string) => /^\+?[\d\s().-]+$/.test(value.trim()) && /^\d{10,15}$/.test(value.replace(/\D/g, ""));
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

type Props = {
  sourcePage: string;
  rentalOnly?: boolean;
  promotion?: string;
  service: RoadTestServiceId | "";
  onServiceChange: (service: RoadTestServiceId | "") => void;
  locationId?: string;
  landingPageId?: string;
  formLocation: "embedded" | "popup";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerRef?: RefObject<HTMLElement>;
};

/** State lives outside the dialog portal so closing it preserves an enquiry. */
export default function RoadTestEnquiry({ rentalOnly = false, promotion, sourcePage, service, onServiceChange, locationId, landingPageId = "road-test", formLocation, open, onOpenChange, triggerRef }: Props) {
  const id = useId();
  const attribution = useMemo(() => readPaidLandingAttribution(landingPageId), [landingPageId]);
  const [name, setName] = useState("");
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [area, setArea] = useState(locationId ?? readBookingLocation());
  const [testStatus, setTestStatus] = useState("not-booked");
  const [testCentre, setTestCentre] = useState("");
  const [testDate, setTestDate] = useState("");
  const [testTime, setTestTime] = useState("");
  const [licenceClass, setLicenceClass] = useState("Class 7");
  const [rentalNeed, setRentalNeed] = useState("Vehicle rental");
  const [warmupNeed, setWarmupNeed] = useState("Please advise");
  const [step, setStep] = useState(1);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const leadId = useRef(crypto.randomUUID());
  const statusRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const areaRef = useRef<HTMLSelectElement>(null);
  useEffect(() => { if (locationId !== undefined) setArea(locationId); }, [locationId]);
  useEffect(() => { if (step === 2 && (formLocation === "embedded" || open)) areaRef.current?.focus(); }, [step, open, formLocation]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => { if (sent) statusRef.current?.focus(); }, [sent]);
  const selected = roadTestServices.find(s => s.id === service);
  const isRental = service === "lesson-road-test-prep-course";
  const asksAboutTest = service === "lesson-road-test-prep-course" || service === "mock-test-evaluation";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current || sent) return;
    if (!selected) { setError("Choose the service you would like to enquire about."); return; }
    if (!/\p{L}/u.test(name.trim())) { setError("Please enter your name."); return; }
    if ((method === "phone" && !validPhone(phone)) || (step === 2 && phone.trim() && !validPhone(phone))) { setError("Enter a phone number with 10–15 digits."); return; }
    if ((method === "email" && !validEmail(email)) || (step === 2 && email.trim() && !validEmail(email))) { setError("Enter a valid email address."); return; }
    setError("");
    if (step === 1) { setStep(2); return; }
    lock.current = true; setBusy(true);
    try {
      const captcha = await getCaptchaVerification("paid_landing_lead_submit");
      const { submitFreeTrialLead } = await import("@/lib/leadService");
      const areaName = enquiryAreas.find(l => l.id === area)?.name;
      const booked = asksAboutTest && testStatus === "booked";
      const answers = [
        { question: "Requested service", answer: selected.name },
        { question: "Preferred contact method", answer: method === "phone" ? "Phone" : "Email" },
        ...(areaName ? [{ question: "Preferred area", answer: areaName }] : []),
        ...(asksAboutTest ? [{ question: "ICBC road test booking", answer: booked ? "Booked" : "Not booked yet" }] : []),
        ...(booked && testCentre.trim() ? [{ question: "Test centre", answer: testCentre.trim() }] : []),
        ...(booked && testDate ? [{ question: "Test date", answer: testDate }] : []),
        ...(booked && testTime ? [{ question: "Test time", answer: testTime }] : []),
        ...(isRental ? [{ question: "Licence class", answer: licenceClass }, { question: "Vehicle rental requirement", answer: rentalNeed }, { question: "Warm-up lesson requirement", answer: warmupNeed }] : []),
        ...(promotion ? [{ question: "Requested promotion", answer: promotion }] : []),
      ];
      await submitFreeTrialLead({
        fullName: name.trim(), phone: phone.trim(), email: email.trim() || undefined,
        intent: "lesson_plan_request", sourcePage, formLocation, leadId: leadId.current,
        goal: promotion || selected.name, requestedService: service, preferredContactMethod: method,
        serviceArea: area || undefined, testDate: booked ? testDate : undefined,
        testCentre: booked ? testCentre.trim() : undefined,
        note: `Availability enquiry: ${promotion || selected.name}. No lesson, vehicle or ICBC test appointment has been booked.${area === "saanich" ? " Saanich quote and pickup confirmation requested." : ""}`,
        ontendoAnswers: answers, attribution,
        marketingConsent, consentTimestamp: new Date().toISOString(),
        captchaProvider: captcha.provider ?? undefined, captchaToken: captcha.token ?? undefined, captchaAction: captcha.action ?? undefined,
      });
      setSent(true);
    } catch {
      lock.current = false;
      setError("Your request could not be sent. Your details are still here. Please try again or call 250-542-3673.");
    } finally { setBusy(false); }
  };

  const contactField = (kind: "phone" | "email", required: boolean) => <label className="block text-sm font-semibold" htmlFor={`${id}-${kind}`}>
    {kind === "phone" ? "Phone number" : "Email address"}{required ? " (required)" : " (optional)"}
    <input id={`${id}-${kind}`} name={kind} type={kind === "phone" ? "tel" : "email"} inputMode={kind === "phone" ? "tel" : "email"} autoComplete={kind === "phone" ? "tel" : "email"} maxLength={kind === "phone" ? 30 : 200} required={required} value={kind === "phone" ? phone : email} onChange={event => kind === "phone" ? setPhone(event.target.value) : setEmail(event.target.value)} className={fieldClass} />
  </label>;

  const content = sent ? <div ref={statusRef} role="status" tabIndex={-1} className="rounded-xl bg-blue-50 p-5 focus:outline-none focus:ring-2 focus:ring-blue-300">
    <h3 className="text-xl font-bold">Thanks, we got your enquiry.</h3>
    <p className="mt-2">Our team will contact you to confirm availability and the next step. No lesson, vehicle or ICBC test appointment has been booked.</p>
    <CallbackThankYouButton />
    <button type="button" className="mt-4 min-h-12 font-semibold text-[#1d52a1] underline" onClick={() => { leadId.current = crypto.randomUUID(); lock.current = false; setSent(false); setStep(1); setError(""); requestAnimationFrame(() => document.getElementById(`${id}-name`)?.focus()); }}>Start another enquiry</button>
  </div> : <form aria-label={formLocation === "popup" ? "Request a callback" : "Contact our team"} noValidate onSubmit={submit} aria-busy={busy} className="space-y-4">
    <p className="text-sm font-semibold text-slate-600" aria-live="polite">Step {step} of 2</p>
    <fieldset disabled={busy} className="space-y-4">
      <label className="block text-sm font-semibold" htmlFor={`${id}-service`}>Requested service
        <select id={`${id}-service`} disabled={rentalOnly} value={service} onChange={event => onServiceChange(isRoadTestService(event.target.value) ? event.target.value : "")} required className={fieldClass}>
          <option value="">Choose a service</option>{roadTestServices.map(s => <option key={s.id} value={s.id}>{rentalOnly && s.id === "lesson-road-test-prep-course" ? "Road-test vehicle availability" : s.name}</option>)}
        </select>
      </label>
      {step === 1 ? <>
        <label className="block text-sm font-semibold" htmlFor={`${id}-name`}>Full name
          <input id={`${id}-name`} name="fullName" autoComplete="name" required maxLength={150} value={name} onChange={event => setName(event.target.value)} className={fieldClass} />
        </label>
        <fieldset><legend className="text-sm font-semibold">How would you like us to contact you?</legend><div className="mt-2 flex gap-3">
          {(["phone", "email"] as const).map(value => <label key={value} className="flex min-h-12 flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3"><input type="radio" name={`${id}-contact-method`} value={value} checked={method === value} onChange={() => setMethod(value)} className="h-4 w-4" />{value === "phone" ? "Phone" : "Email"}</label>)}
        </div></fieldset>
        {contactField(method, true)}
      </> : <>
        <label className="block text-sm font-semibold" htmlFor={`${id}-area`}>Preferred area (optional)
          <select ref={areaRef} id={`${id}-area`} value={area} onChange={event => { setArea(event.target.value); rememberBookingLocation(event.target.value); }} className={fieldClass}>
            <option value="">Not sure yet</option>{enquiryAreas.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
        {area === "saanich" && <p className="text-sm text-slate-600">We’ll confirm your Saanich pickup arrangements and quote before you book.</p>}
        {asksAboutTest && <>
          <label className="block text-sm font-semibold" htmlFor={`${id}-booked`}>Have you booked your ICBC road test?
            <select id={`${id}-booked`} value={testStatus} onChange={event => setTestStatus(event.target.value)} className={fieldClass}><option value="not-booked">Not booked yet</option><option value="booked">Booked</option></select>
          </label>
          {testStatus === "booked" && <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold" htmlFor={`${id}-centre`}>Test centre (optional)<input id={`${id}-centre`} value={testCentre} maxLength={120} onChange={event => setTestCentre(event.target.value)} className={fieldClass} /></label>
            <label className="block text-sm font-semibold" htmlFor={`${id}-date`}>Test date (optional)<input id={`${id}-date`} type="date" value={testDate} onChange={event => setTestDate(event.target.value)} className={fieldClass} /></label>
            {isRental && <label className="block text-sm font-semibold" htmlFor={`${id}-time`}>Test time (optional)<input id={`${id}-time`} type="time" value={testTime} onChange={event => setTestTime(event.target.value)} className={fieldClass} /></label>}
          </div>}
        </>}
        {isRental && <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold" htmlFor={`${id}-licence`}>Licence class<select id={`${id}-licence`} value={licenceClass} onChange={e => setLicenceClass(e.target.value)} className={fieldClass}>{["Class 7", "Class 5", "Other / please advise"].map(v => <option key={v}>{v}</option>)}</select></label>
          <label className="block text-sm font-semibold" htmlFor={`${id}-rental`}>Vehicle rental requirement<select id={`${id}-rental`} value={rentalNeed} onChange={e => setRentalNeed(e.target.value)} className={fieldClass}>{["Vehicle rental", "Vehicle rental and preparation", "Please advise"].map(v => <option key={v}>{v}</option>)}</select></label>
          <label className="block text-sm font-semibold" htmlFor={`${id}-warmup`}>Warm-up lesson requirement<select id={`${id}-warmup`} value={warmupNeed} onChange={e => setWarmupNeed(e.target.value)} className={fieldClass}>{["Please advise", "Yes, please", "No additional warm-up requested"].map(v => <option key={v}>{v}</option>)}</select></label>
        </div>}
        {contactField(method === "phone" ? "email" : "phone", false)}
      </>}
    </fieldset>
    {error && <p ref={errorRef} role="alert" tabIndex={-1} className="rounded-lg bg-red-50 p-3 text-sm text-red-800 focus:outline-none focus:ring-2 focus:ring-red-300">{error}</p>}
    <div className="flex gap-3">{step === 2 && <button type="button" disabled={busy} onClick={() => { setStep(1); setError(""); requestAnimationFrame(() => document.getElementById(`${id}-name`)?.focus()); }} className="min-h-12 px-4 font-semibold text-[#1d52a1] underline">Back</button>}
      <button type="submit" disabled={busy} className={`${buttonClass} flex-1`}>{busy ? "Sending enquiry…" : step === 1 ? "Next" : "Send availability enquiry"}</button>
    </div>
    {step === 2 && <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy} email={email} />}
    <p className="text-sm leading-relaxed text-slate-600">No payment required. By submitting, you ask Shanaya’s Driving School to contact you about this enquiry. <Link to="/policies/privacy-policy" className="underline underline-offset-4">Privacy policy</Link>.</p>
  <div className="mt-3"><CallbackBookingLink /></div>
      </form>;
  if (formLocation === "embedded") return content;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl p-5 sm:p-7" onCloseAutoFocus={event => { if (triggerRef?.current) { event.preventDefault(); triggerRef.current.focus(); } }} onOpenAutoFocus={event => { if (sent) { event.preventDefault(); statusRef.current?.focus(); } else if (step === 2) { event.preventDefault(); areaRef.current?.focus(); } }}>
    <DialogTitle className="pr-7 text-2xl font-bold">{sent ? "Enquiry received" : "Check road-test availability"}</DialogTitle>
    <DialogDescription>Tell us what you need. We’ll confirm availability before you book.</DialogDescription>{content}
  </DialogContent></Dialog>;
}
