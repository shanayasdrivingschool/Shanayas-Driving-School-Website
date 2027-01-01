import { useId } from "react";
import { hasMarketingEmail, MARKETING_EMAIL_ADDRESS, MARKETING_EMAIL_CONSENT_TEXT, MARKETING_EMAIL_CONTACT } from "@/lib/marketingConsent";

type Props = { checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; email?: string; className?: string };

export default function MarketingEmailConsent({ checked, onChange, disabled = false, email, className = "" }: Props) {
  const id = useId();
  const needsEmail = email !== undefined && !hasMarketingEmail(email);
  return <div lang="en" dir="ltr" className={`my-3 text-left text-xs leading-relaxed text-slate-600 ${className}`}>
    <label htmlFor={id} className="!flex min-h-11 cursor-pointer !items-start gap-2 !text-xs !font-normal !leading-relaxed">
      <input id={id} name="marketingEmailConsent" type="checkbox" checked={!needsEmail && checked} disabled={disabled || needsEmail}
        onChange={event => onChange(event.target.checked)} aria-describedby={`${id}-details`}
        className="!mt-0.5 !h-4 !w-4 shrink-0 !p-0 accent-[#1d52a1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
      <span>{MARKETING_EMAIL_CONSENT_TEXT} <span className="whitespace-nowrap">(Optional)</span></span>
    </label>
    <p id={`${id}-details`} className="!mt-0 !text-xs !leading-relaxed">
      {needsEmail && <span className="block">Add your email address to receive offers.</span>}
      {MARKETING_EMAIL_CONTACT}. <a href={`mailto:${MARKETING_EMAIL_ADDRESS}`} className="break-all underline">{MARKETING_EMAIL_ADDRESS}</a>.{" "}
      <a href="/policies/privacy-policy/" target="_blank" rel="noreferrer" className="underline">Privacy policy</a>.
    </p>
  </div>;
}
