import { pushLandingFormStart, pushLeadConversion } from "@/lib/analytics";

const form = document.querySelector<HTMLFormElement>("#christmas-lead-form");
const context = { landingPageId: "christmas", sourcePage: "/christmas", contentGroup: "christmas", funnel: "lesson_plan_request" };
const interests: Record<string, string> = {
  undecided: "Help me choose",
  beginner: "Beginner’s Driving Course",
  custom: "5+ custom driving lessons",
};

if (form) {
  const fields = form.querySelector<HTMLFieldSetElement>("fieldset")!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const failure = document.querySelector<HTMLParagraphElement>("#christmas-form-error")!;
  const success = document.querySelector<HTMLDivElement>("#christmas-form-success")!;
  const panel = document.querySelector<HTMLElement>("#christmas-enquiry")!;
  const control = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
  let pending = false;
  let sent = false;
  let started = false;
  let leadId = "";

  fields.disabled = false;
  form.querySelector<HTMLElement>("[data-form-loading]")!.hidden = true;

  const start = () => {
    if (started) return;
    started = true;
    pushLandingFormStart(context);
  };
  form.addEventListener("input", start);
  form.addEventListener("change", start);
  form.addEventListener("focusin", () => document.body.classList.add("enquiry-editing"));
  form.addEventListener("focusout", event => {
    if (!form.contains(event.relatedTarget as Node | null)) document.body.classList.remove("enquiry-editing");
  });

  const setError = (name: string, message: string) => {
    const input = control(name);
    input.setAttribute("aria-invalid", String(Boolean(message)));
    const error = document.querySelector<HTMLElement>(`#christmas-${name}-error`)!;
    error.textContent = message;
    error.hidden = !message;
  };
  form.addEventListener("input", event => {
    const target = event.target as HTMLInputElement;
    if (["fullName", "phone", "email"].includes(target.name)) setError(target.name, "");
  });

  document.querySelectorAll<HTMLAnchorElement>('a[href="#christmas-enquiry"]').forEach(link => {
    link.addEventListener("click", () => {
      const interest = link.dataset.interest;
      if (!pending && !sent && interest && interests[interest]) control("interest").value = interest;
      if (sent) success.focus();
      else control("fullName").focus({ preventScroll: true });
    });
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || sent) return;
    start();
    failure.hidden = true;
    const fullName = control("fullName").value.trim();
    const phone = control("phone").value.trim();
    const email = control("email").value.trim();
    const interest = interests[control("interest").value] || interests.undecided;
    const errors = {
      fullName: /\p{L}/u.test(fullName) ? "" : "Please enter your name.",
      phone: /^\+?[\d\s().-]+$/.test(phone) && /^\d{10,15}$/.test(phone.replace(/\D/g, "")) ? "" : "Please enter a phone number with 10–15 digits.",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Please enter a valid email address.",
    };
    Object.entries(errors).forEach(([name, message]) => setError(name, message));
    const firstError = Object.keys(errors).find(name => errors[name as keyof typeof errors]);
    if (firstError) { control(firstError).focus(); return; }

    pending = true;
    fields.disabled = true;
    form.setAttribute("aria-busy", "true");
    submit.textContent = "Sending your enquiry…";
    if (!leadId) leadId = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `christmas-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
      // The shared CRM, CAPTCHA and Meta code load only when a valid form is sent.
      const [{ getCaptchaVerification }, { submitFreeTrialLead }] = await Promise.all([
        import("@/lib/captcha"), import("@/lib/leadService"),
      ]);
      const captcha = await getCaptchaVerification("paid_landing_lead_submit");
      await submitFreeTrialLead({
        fullName, phone, email,
        intent: "lesson_plan_request",
        sourcePage: "/christmas",
        goal: interest,
        note: `Christmas 30% offer enquiry. Lesson interest: ${interest}. Callback requested; confirm eligibility and available lesson dates.`,
        marketingConsent: false,
        consentTimestamp: new Date().toISOString(),
        leadId,
        attribution: { landingPageId: "christmas" },
        captchaProvider: captcha.provider ?? undefined,
        captchaToken: captcha.token ?? undefined,
        captchaAction: captcha.action ?? undefined,
      });
      sent = true;
      form.hidden = true;
      panel.querySelector<HTMLElement>("[data-enquiry-intro]")!.hidden = true;
      success.hidden = false;
      success.focus();
      pushLeadConversion({ intent: "lesson_plan_request", sourcePage: "/christmas", emailProvided: true, leadId, landingPageId: "christmas" });
    } catch {
      // Do not clear entered details or count an unsuccessful request as a lead.
      failure.textContent = "Your enquiry couldn’t be sent. Your details are still here — please try again, or call 250-542-3673.";
      failure.hidden = false;
      failure.focus();
    } finally {
      pending = false;
      fields.disabled = sent;
      form.setAttribute("aria-busy", "false");
      submit.textContent = "Request my Christmas offer";
    }
  });
}
