import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Gift, Copy, Check, Loader2 } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { giftLink, giftMoney, giftRequest, type GiftVoucher } from "@/lib/giftVoucherService";
import { serviceLocationsById } from "@/data/serviceLocations";
import "./giftcard.css";

function Envelope({ opening = false }: { opening?: boolean }) {
  return <div className={`gift-envelope-shell${opening ? " is-opening" : ""}`} aria-hidden="true">
    <div className="gift-envelope-back" />
    <div className="gift-envelope-flap" />
    <div className="gift-envelope-front" />
    <div className="gift-envelope-seal">S</div>
  </div>;
}

export default function GiftCard() {
  const navigate = useNavigate();
  const [code, setCode] = useState(() => {
    try { return decodeURIComponent(window.location.hash.slice(1)) || window.sessionStorage.getItem("gift-view-code") || ""; } catch { return ""; }
  });
  const [gift, setGift] = useState<GiftVoucher | null>(null);
  const [reservations, setReservations] = useState<Array<{ order_id: string; amount_cents: number; created_at: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);
  const [revealId, setRevealId] = useState(0);

  async function lookup(value: string, reveal = true) {
    setBusy(true); setError(""); setActionError(""); setCopied(false);
    if (reveal) { setGift(null); setReservations([]); }
    try {
      const result = await giftRequest("lookup", value);
      window.sessionStorage.setItem("gift-view-code", result.gift.code);
      if (reveal) setRevealId((current) => current + 1);
      setGift(result.gift); setReservations(result.reservations); setCode(result.gift.code);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to open your gift.";
      if (reveal) setError(message); else setActionError(message);
    }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const initialCode = code;
    // Keep bearer codes out of subsequent URLs, analytics and copied page addresses.
    if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname);
    if (initialCode) void lookup(initialCode);
    // Only open the original link once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function cancel(orderId: string) {
    if (!gift) return;
    setBusy(true); setActionError("");
    try { await giftRequest("cancel", gift.code, orderId); await lookup(gift.code, false); }
    catch (e) { setActionError(e instanceof Error ? e.message : "Unable to release credit."); }
    finally { setBusy(false); }
  }

  function useGift() {
    if (!gift) return;
    window.sessionStorage.setItem("checkout-gift-code", gift.code);
    const params = new URLSearchParams({ package: gift.package_id || "", location: gift.location_id || "", duration: String(gift.duration_minutes || 90) });
    if (gift.package_id === "custom-lessons") {
      params.delete("package"); params.set("course", "make-your-own-class"); params.set("quantity", String(gift.lesson_count));
    }
    navigate(gift.kind === "package" ? `/checkout?${params}` : "/packages");
  }

  const usable = gift?.is_active && gift.available_cents > 0;
  return <>
    <SiteHeader tone="brand" />
    <main className="gift-page">
      <div className="gift-wrap">
        <div className="gift-intro">
          <span className="gift-eyebrow"><Gift size={18} aria-hidden="true" /> Shanaya’s gift vouchers</span>
          <h1>A gift for <span>the road ahead.</span></h1>
          <p>Enter your code to open your gift and see what’s waiting inside.</p>
        </div>
        <form className="gift-lookup" onSubmit={(event: FormEvent) => { event.preventDefault(); if (!busy) void lookup(code); }} aria-busy={busy}>
          <label htmlFor="gift-code">Gift voucher code</label>
          <div className="gift-lookup-bar">
            <input id="gift-code" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={80}
              placeholder="Enter your gift code" value={code} onChange={(event) => { setCode(event.target.value); setError(""); }}
              required disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? "gift-error" : "gift-code-hint"} />
            <button className="gift-button gift-check-button" disabled={busy} type="submit">
              {busy ? <Loader2 className="gift-spinner" size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
              {busy ? "Checking…" : "Check status"}
            </button>
          </div>
          <p id="gift-code-hint" className="gift-lookup-hint">Your gift code is on your voucher or in the link you received.</p>
          {error && <p id="gift-error" role="alert" className="gift-error">{error}</p>}
        </form>
        <p className="sr-only" role="status">{busy ? "Checking your voucher." : gift ? "Gift found. Your voucher details are below." : ""}</p>
        <div className="gift-stage">
          {gift ? <section className="gift-reveal" key={revealId} aria-label="Your gift voucher">
            <Envelope opening />
            <article className="gift-letter" aria-labelledby="gift-title">
              <div className="gift-ribbon" aria-hidden="true"><Gift size={25} strokeWidth={1.5} /></div>
              <p className="gift-kicker">{gift.recipient_name ? `A gift for ${gift.recipient_name}` : "A gift for you"}</p>
              <h2 id="gift-title" className="gift-value">{gift.kind === "credit" ? giftMoney(gift.original_cents) : gift.package_title}</h2>
              <p className="gift-value-caption">{gift.kind === "credit" ? "CAD in driving lesson credit" : "Driving lesson package"}</p>
              {gift.message && <blockquote className="gift-message">{gift.message}</blockquote>}
              {gift.sender_name && <p className="gift-from">From {gift.sender_name}</p>}
              <div className="gift-status" role="status">{!gift.is_active ? "Inactive — contact the school" : gift.balance_cents === 0 ? "Fully redeemed" : gift.available_cents === 0 ? "Reserved for checkout" : "Ready to use"}</div>
              <dl className="gift-details">
                {gift.kind === "credit" ? <>
                  <div><dt>Available credit</dt><dd>{giftMoney(gift.available_cents)} CAD</dd></div>
                  <div><dt>Remaining balance</dt><dd>{giftMoney(gift.balance_cents)} CAD</dd></div>
                </> : <>
                  <div><dt>Location</dt><dd>{serviceLocationsById[gift.location_id || ""]?.name || gift.location_id}</dd></div>
                  {gift.lesson_count && <div><dt>Lesson count</dt><dd>{gift.lesson_count} lessons</dd></div>}
                  <div><dt>Lesson selection</dt><dd>{gift.duration_minutes}-minute lessons</dd></div>
                  <div><dt>Package use</dt><dd>One package booking</dd></div>
                </>}
                <div><dt>Issued</dt><dd>{new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeZone: "America/Vancouver" }).format(new Date(gift.created_at))}</dd></div>
              </dl>
              {gift.details && <div className="gift-inclusions"><h3>What’s included</h3><p>{gift.details}</p></div>}
              <p className="gift-code-label">Your gift code</p><p className="gift-code">{gift.code}</p>
              <button className="gift-text-button" type="button" onClick={async () => {
                try { await navigator.clipboard.writeText(giftLink(gift.code)); setCopied(true); }
                catch { setActionError("The link couldn’t be copied. You can share the gift code instead."); }
              }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Gift link copied" : "Copy gift link"}</button>
            {actionError && <p role="alert" className="gift-error">{actionError}</p>}
            <div className="gift-booking">
              <h2>{gift.kind === "credit" ? "Put your credit to use" : "Book your gifted package"}</h2>
              <p>{gift.kind === "credit" ? "Choose your lessons and enter this code in the promo or gift voucher field at checkout. Unused credit stays on your voucher for later bookings." : "Your voucher covers the package and lesson selection shown here, including the checkout tax. Use the button below to select it."}</p>
              <button className="gift-button" disabled={!usable || busy} onClick={useGift}>{gift.kind === "credit" ? "Choose lessons" : "Book this package"}<ArrowRight size={18} /></button>
              <p className="gift-small">Scheduling is confirmed by the school. Keep your code private: anyone with it can use the voucher.</p>
            </div>
            {reservations.length > 0 && <div className="gift-booking">
              <h2>Credit reserved at checkout</h2><p>An unfinished checkout is holding part or all of this gift. Cancel it to make the credit available again.</p>
              {reservations.map((r) => <div className="gift-reservation" key={r.order_id}><span>{giftMoney(r.amount_cents)} CAD reserved</span><button disabled={busy} onClick={() => void cancel(r.order_id)} className="gift-text-button">Cancel unfinished checkout</button></div>)}
            </div>}
            </article>
          </section> : <div className="gift-waiting">
            <Envelope />
            <p>{busy ? "Finding your gift…" : "Something thoughtful, waiting to be opened."}</p>
          </div>}
        </div>
        <p className="gift-help">Need a hand with your gift? <Link to="/contact">Contact the school</Link>.</p>
      </div>
    </main>
    <SiteFooter showLeadForm={false} />
  </>;
}
