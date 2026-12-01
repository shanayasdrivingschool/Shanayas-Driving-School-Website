import { useEffect } from "react";
import { Link } from "react-router-dom";
import PageNameSection from "@/components/PageNameSection";
import SiteFooter from "@/components/SiteFooter";
import { FINANCING_DESCRIPTION, FINANCING_TERMS } from "@/lib/financing";

const PaymentPlanOptions = () => {
  useEffect(() => {
    document.title = "Payment Plan Options | Shanaya's Driving School";
  }, []);

  return (
    <main className="bg-white text-[#202121]">
      <PageNameSection
        eyebrow="Flexible payment options"
        title={<span className="text-white">Klarna &amp; Afterpay</span>}
        description={FINANCING_DESCRIPTION}
        backgroundImage="/landing/road-test-prep-victoria.webp"
        minHeightClassName="min-h-[420px] md:min-h-[480px]"
        contentLayout="center"
        titleClassName="text-white"
      />
      <section id="packages" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="text-3xl font-black text-[#1d52a1]">Review your options at checkout</h2>
        <p className="mt-5 leading-relaxed text-slate-600">
          Checkout charges the full displayed order total. For an eligible purchase, a provider may let you repay that amount over time.
          The available methods depend on your order, location and the provider&apos;s eligibility checks.
        </p>
        <p className="mt-4 leading-relaxed text-slate-600">{FINANCING_TERMS}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {[
            { name: "Klarna", text: "If Klarna appears at checkout, select it to review the payment options offered for your purchase." },
            { name: "Afterpay", text: "If Afterpay appears at checkout, select it to review your repayment schedule and complete the provider’s approval steps." },
          ].map((provider) => (
            <article key={provider.name} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="text-2xl font-bold text-slate-900">{provider.name}</h3>
              <p className="mt-3 leading-relaxed text-slate-600">{provider.text}</p>
            </article>
          ))}
        </div>
        <h2 className="mt-12 text-2xl font-bold text-slate-900">How to choose a payment option</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-slate-600">
          <li>Choose your course or package and enter your billing details.</li>
          <li>Review the methods available for your order in the secure checkout.</li>
          <li>If you select a provider, review the amount due, repayment dates, interest and any fees before accepting.</li>
          <li>Complete checkout and check your payment confirmation.</li>
        </ol>
        <h2 className="mt-12 text-2xl font-bold text-slate-900">If a provider is unavailable</h2>
        <p className="mt-4 leading-relaxed text-slate-600">
          A payment option may not be offered for every purchase, and approval is not guaranteed. You can use an available card option
          or <Link to="/contact" className="font-semibold text-[#1d52a1] underline">contact the school</Link> with booking questions.
        </p>
        <h2 className="mt-12 text-2xl font-bold text-slate-900">Existing school payment agreements</h2>
        <p className="mt-4 leading-relaxed text-slate-600">
          If you already have a written payment schedule agreed directly with the school, refer to that agreement and the{' '}
          <Link to="/policies/installment-policy" className="font-semibold text-[#1d52a1] underline">instalment policy</Link>.
          For Klarna or Afterpay purchases, use the repayment terms provided by your selected provider.
        </p>
        <Link to="/packages" className="mt-9 inline-flex rounded-full bg-[#1d52a1] px-7 py-3 font-bold text-white hover:bg-[#17488d]">
          Browse courses and packages
        </Link>
      </section>
      <SiteFooter />
    </main>
  );
};

export default PaymentPlanOptions;
