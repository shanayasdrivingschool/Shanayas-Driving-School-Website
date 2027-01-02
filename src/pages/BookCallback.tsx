import { useRef, useState, useEffect, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import { format } from "date-fns";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Calendar } from "@/components/ui/calendar";
import MarketingEmailConsent from "@/components/MarketingEmailConsent";
import { consultationCourses } from "@/data/consultationCourses";
import { getCaptchaVerification } from "@/lib/captcha";
import { submitFreeTrialLead } from "@/lib/leadService";
import { callbackDay, callbackTime, callbackDateTime, getCallbackAvailability, downloadCallbackCalendar, type CallbackConfirmation } from "@/lib/callbackScheduler";
const input="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500";
export default function BookCallback() {
  const location=useLocation();
  const availability=useQuery({queryKey:["callback-availability"],queryFn:getCallbackAvailability,refetchInterval:30_000,staleTime:0,retry:1});
  const [day,setDay]=useState<Date>();
  const [slot,setSlot]=useState("");
  const [step,setStep]=useState<1 | 2>(1);
  const stepHeading=useRef<HTMLHeadingElement>(null);
  const changedStep=useRef(false);
  const goToStep=(next:1 | 2)=>{changedStep.current=true;setStep(next);};
  useEffect(()=>{if(changedStep.current){stepHeading.current?.focus();}},[step]);
  const [busy,setBusy]=useState(false);
  const [failure,setFailure]=useState("");
  const [confirmation,setConfirmation]=useState<CallbackConfirmation>();
  const [marketingConsent,setMarketingConsent]=useState(false);
  const [details,setDetails]=useState({fullName:"",email:"",phone:"",topic:"",note:""});
  const requestId=useRef(crypto.randomUUID());const lock=useRef(false);const result=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if(confirmation || failure) result.current?.focus(); },[confirmation,failure]);
  const days=new Set(availability.data?.slots.map(s=>callbackDay(s.startsAt)) ?? []);
  const selectedDay=day ? format(day,"yyyy-MM-dd") : "";
  const slots=availability.data?.slots.filter(s=>callbackDay(s.startsAt)===selectedDay) ?? [];
  const selected=availability.data?.slots.find(s=>s.startsAt===slot);
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();if(lock.current || step!==2)return;
    if(!selected || !availability.data?.enabled){setFailure("That time is no longer available. Please choose another date and time.");goToStep(1);return;}
    if(!details.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()) || !/^\+?[\d\s().-]+$/.test(details.phone.trim()) || !/^\d{10,15}$/.test(details.phone.replace(/\D/g,""))){setFailure("Enter your name, a valid email and a phone number with 10–15 digits.");return;}
    lock.current=true;setBusy(true);setFailure("");
    try {
      const captcha=await getCaptchaVerification("free_trial_request");
      const params=new URLSearchParams(location.search);const origin=params.get("from")||"/book-callback";
      const source=origin.startsWith("/")&&!origin.startsWith("//") ? origin.slice(0,140):"/book-callback";
      const saved=await submitFreeTrialLead({...details,callbackStart:selected.startsAt,goal:details.topic,
        note:`Scheduled phone callback: ${callbackDateTime(selected.startsAt)}. ${details.note}`,
        intent:"lesson_plan_request",sourcePage:source,leadId:requestId.current,marketingConsent,
        attribution:{landingPageId:"book-callback",utmSource:params.get("utm_source")||undefined,utmMedium:params.get("utm_medium")||undefined,utmCampaign:params.get("utm_campaign")||undefined,gclid:params.get("gclid")||undefined},
        captchaProvider:captcha.provider??undefined,captchaToken:captcha.token??undefined,captchaAction:captcha.action??undefined});
      if(!saved.callback?.id || saved.callback.status!=="scheduled")throw new Error("callback_unconfirmed");
      setConfirmation(saved.callback);
    } catch(error) {
      const unavailable=error instanceof Error && error.message.includes("callback_slot_unavailable");
      setFailure(unavailable ? "Someone just booked that time, or availability changed. Please choose another time." : "We couldn’t confirm your callback. Try again or call 250-542-3673. Your details are still here.");
      if(unavailable){setSlot("");goToStep(1);}void availability.refetch();
    } finally {lock.current=false;setBusy(false);}
  };
  return <><div className="border-b bg-white px-4"><SiteHeader tone="dark" /></div><main className="bg-slate-50 px-4 py-10 sm:py-16">
    <div className="mx-auto max-w-4xl"><Link to="/contact" className="text-sm text-[#1d52a1] underline">Contact the school</Link>
      <h1 className="mt-4 text-3xl font-bold text-slate-950 sm:text-4xl">Book a callback</h1>
      <p className="mt-3 text-slate-600">Choose a time for our team to call you about lessons, prices or your next step. This reserves a phone call, not a driving lesson.</p>
      {confirmation ? <div ref={result} tabIndex={-1} role="status" className="mt-8 rounded-2xl border bg-white p-6">
        <h2 className="text-2xl font-bold">Your callback is booked</h2><p className="mt-3 font-semibold">{callbackDateTime(confirmation.startsAt)}</p><p className="mt-2">We’ll call {details.phone}. Times are shown in Victoria, B.C.</p>
        <button onClick={()=>downloadCallbackCalendar(confirmation)} className="mt-5 min-h-11 rounded-lg bg-[#1d52a1] px-5 py-3 font-semibold text-white">Add to my calendar</button>
        <p className="mt-4 text-sm">Need to change or cancel? Call <a href="tel:+12505423673" className="underline">250-542-3673</a>. Keep this confirmation or save the calendar event.</p>
      </div> : <form onSubmit={submit} className="mt-8" aria-label="Book a scheduled callback" aria-busy={busy}>
        {availability.isPending ? <p role="status">Loading available callback times…</p> : availability.isError ? <div role="alert" className="rounded-xl border bg-white p-5"><p>{availability.error.message}</p><button type="button" onClick={()=>void availability.refetch()} className="mt-2 min-h-11 underline">Try again</button></div> : !availability.data?.enabled || !availability.data.slots.length ? <div role="status" className="rounded-xl border bg-white p-5">There are no callback times available right now. <Link to="/contact" className="underline">Send an enquiry</Link> or <a href="tel:+12505423673" className="underline">call 250-542-3673</a>.</div> : <>
          <ol aria-label="Callback booking progress" className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-600">
            <li aria-current={step===1 ? "step" : undefined} className={step===1 ? "text-[#1d52a1]" : ""}>1. Date &amp; time</li>
            <li aria-current={step===2 ? "step" : undefined} className={step===2 ? "text-[#1d52a1]" : ""}>2. Your details</li>
          </ol>
          {step===1 ? <fieldset disabled={busy} className="min-w-0 rounded-2xl border bg-white p-4 sm:p-6">
            <legend className="sr-only">Choose a callback date and time</legend>
            <h2 ref={stepHeading} tabIndex={-1} className="text-xl font-semibold outline-none">1. Choose your date and time</h2>
            <p className="mt-2 text-sm text-slate-600">{availability.data.durationMinutes}-minute phone call · Victoria time (PCT, UTC−7).</p>
            <div className="mt-6 grid min-w-0 gap-6 md:grid-cols-2">
              <section aria-label="Callback date" className="min-w-0">
                <h3 className="font-semibold text-slate-950">Choose a date</h3>
                <Calendar mode="single" selected={day} onSelect={date=>{setDay(date);setSlot("");setFailure("");}} defaultMonth={day ?? new Date(`${availability.data.today}T12:00:00`)} fromDate={new Date(`${availability.data.today}T12:00:00`)} toDate={new Date(`${availability.data.lastDate}T12:00:00`)} disabled={date=>!days.has(format(date,"yyyy-MM-dd"))} className="mt-3 w-fit max-w-full px-0" />
              </section>
              <section aria-labelledby="callback-times-heading" className="min-w-0 border-t border-slate-200 pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                <h3 id="callback-times-heading" className="font-semibold text-slate-950">{day ? format(day,"EEEE, MMMM d") : "Choose a time"}</h3>
                {!day && <p className="mt-3 text-sm text-slate-600">Select an available date to see times.</p>}
                {day && !slots.length && <p role="status" className="mt-3 text-sm text-slate-600">No times remain on this date. Choose another date.</p>}
                {!!slots.length && <p className="mt-2 text-sm text-slate-600">Select a time to continue to your details.</p>}
                <div className="mt-3 grid max-h-80 grid-cols-2 gap-2 overflow-y-auto overscroll-contain p-1" aria-label="Available callback times">
                  {slots.map(s=><button type="button" key={s.startsAt} aria-pressed={slot===s.startsAt} onClick={()=>{setSlot(s.startsAt);setFailure("");goToStep(2);}} className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d52a1] ${slot===s.startsAt?"border-[#1d52a1] bg-[#1d52a1] text-white":"border-slate-300 text-slate-900 hover:border-[#1d52a1] hover:bg-blue-50"}`}>{callbackTime(s.startsAt)}</button>)}
                </div>
              </section>
            </div>
          </fieldset> : <fieldset disabled={busy} className="mx-auto min-w-0 max-w-2xl space-y-4 rounded-2xl border bg-white p-4 sm:p-6">
            <legend className="sr-only">Your callback contact details</legend>
            <h2 ref={stepHeading} tabIndex={-1} className="text-xl font-semibold outline-none">2. Your contact details</h2>
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm font-semibold">Your callback: {callbackDateTime(slot)}</p>
              <button type="button" disabled={busy} onClick={()=>{setFailure("");goToStep(1);}} className="mt-2 min-h-11 text-sm font-semibold text-[#1d52a1] underline underline-offset-4 disabled:opacity-50">Change date or time</button>
              {!selected && <p role="status" className="mt-2 text-sm text-red-800">That time is no longer available. Please choose another time.</p>}
            </div>
            {([{key:"fullName",label:"Full name",type:"text",autoComplete:"name"},{key:"email",label:"Email",type:"email",autoComplete:"email"},{key:"phone",label:"Phone number",type:"tel",autoComplete:"tel"}] as const).map(f=><label key={f.key} className="block text-sm font-medium">{f.label}<input className={input} type={f.type} autoComplete={f.autoComplete} maxLength={f.key==="phone"?30:180} required value={details[f.key]} onChange={e=>setDetails({...details,[f.key]:e.target.value})}/></label>)}
            <label className="block text-sm font-medium">What would you like to discuss? (optional)<select className={input} value={details.topic} onChange={e=>setDetails({...details,topic:e.target.value})}><option value="">Choose a topic</option>{consultationCourses.map(c=><option key={c}>{c}</option>)}</select></label>
            <label className="block text-sm font-medium">Anything we should know? (optional)<textarea className={input} maxLength={1000} rows={3} value={details.note} onChange={e=>setDetails({...details,note:e.target.value})}/></label>
            <MarketingEmailConsent checked={marketingConsent} onChange={setMarketingConsent} disabled={busy}/>
            <button disabled={busy||!selected} className="min-h-12 w-full rounded-lg bg-[#1d52a1] px-5 py-3 font-semibold text-white disabled:opacity-50">{busy?"Booking your callback…":"Confirm callback"}</button>
            <p className="text-xs leading-5 text-slate-600">By booking, you ask us to call you about this enquiry. Promotional emails are optional. <Link to="/policies/privacy-policy" className="underline">Privacy policy</Link>.</p>
          </fieldset>}
        </>}
        {failure && <div ref={result} tabIndex={-1} role="alert" className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">{failure}</div>}
      </form>}
    </div>
  </main><SiteFooter showLeadForm={false}/></>;
}
