import { useId } from "react";
import ContactForm from "@/components/ContactForm";

export default function ContactSection(tracking: { landingPageId?: string; landingVariant?: string }) {
  const headingId = useId();
  return (
    <section id="contact-enquiry" aria-labelledby={headingId} className="scroll-mt-28 border-y border-slate-200 bg-slate-50 py-7 sm:py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id={headingId} className="text-2xl font-bold text-slate-900">Let’s get you started.</h2>
            <p className="mt-1 text-sm text-slate-600">Leave your details and our team will get in touch.</p>
          </div>
          <a href="tel:+12505423673" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#1d52a1] underline underline-offset-4">Or call 250-542-3673</a>
        </div>
        <ContactForm {...tracking} />
      </div>
    </section>
  );
}
