import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Gift, Copy, Check, Loader2 } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { giftLink, giftMoney, giftRequest, type GiftVoucher } from "@/lib/giftVoucherService";
import { serviceLocationsById } from "@/data/serviceLocations";
import "./giftcard.css";

export default function GiftCard() {
  const navigate = useNavigate();
  const [code, setCode] = useState(() => {
    try { return decodeURIComponent(window.location.hash.slice(1)) || window.sessionStorage.getItem("gift-view-code") || ""; } catch { return ""; }
  });
  const [gift, setGift] = useState<GiftVoucher | null>(null);
  const [reservations, setReservations] = useState<Array<{ order_id: string; amount_cents: number; created_at: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function lookup(value: string) {
    setBusy(true); setError(""); setGift(null); setReservations([]); setCopied(false);
    try {
      const result = await giftRequest("lookup", value);
      window.sessionStorage.setItem("gift-view-code", result.gift.code);
      setGift(result.gift); setReservations(result.reservations); setCode(result.gift.code);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to open your gift."); }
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
    setBusy(true); setError("");
    try { await giftRequest("cancel", gift.code, orderId); await lookup(gift.code); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to release credit."); }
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
          <h1>A gift for<br /><span>the road ahead.</span></h1>
          <p>Open your gift to see your lesson credit or package, a personal message, and how to book.</p>
        </div>
        <div className="gift-layout">
          <section className="gift-envelope" aria-label="Your gift voucher" aria-busy={busy}>
            <div className="gift-ribbon" aria-hidden="true"><Gift size={27} strokeWidth={1.5} /></div>
            {gift ? <>
              <p className="gift-kicker">{gift.recipient_name ? `A gift for ${gift.recipient_name}` : "A gift for you"}</p>
              <h2 className="gift-value">{gift.kind === "credit" ? giftMoney(gift.original_cents) : gift.package_title}</h2>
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
                catch { setError("The link couldn’t be copied. You can share the gift code instead."); }
              }}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Gift link copied" : "Copy gift link"}</button>
            </> : <div className="gift-placeholder">
              <p className="gift-kicker">A little encouragement. A new beginning.</p>
              <h2>Your next chapter<br />starts here.</h2>
              <p>Enter your gift code to unwrap the details.</p>
              <div className="gift-stamp" aria-hidden="true">S<span>SHANAYA’S</span></div>
            </div>}
          </section>
          <aside className="gift-actions">
            <form onSubmit={(event: FormEvent) => { event.preventDefault(); void lookup(code); }}>
              <h2>{gift ? "Check another gift" : "Open your gift"}</h2>
              <label htmlFor="gift-code">Gift voucher code</label>
              <input id="gift-code" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={80}
                placeholder="GIFT-…" value={code} onChange={(event) => setCode(event.target.value)} required aria-describedby={error ? "gift-error" : undefined} />
              <button className="gift-button" disabled={busy} type="submit">{busy ? <Loader2 className="animate-spin" size={18} /> : <Gift size={18} />} {busy ? "Opening…" : "View gift voucher"}</button>
            </form>
            {error && <p id="gift-error" role="alert" className="gift-error">{error}</p>}
            {gift && <div className="gift-booking">
              <h2>{gift.kind === "credit" ? "Put your credit to use" : "Book your gifted package"}</h2>
              <p>{gift.kind === "credit" ? "Choose your lessons and enter this code in the promo or gift voucher field at checkout. Unused credit stays on your voucher for later bookings." : "Your voucher covers the package and lesson selection shown here, including the checkout tax. Use the button below to select it."}</p>
              <button className="gift-button" disabled={!usable || busy} onClick={useGift}>{gift.kind === "credit" ? "Choose lessons" : "Book this package"}<ArrowRight size={18} /></button>
              <p className="gift-small">Scheduling is confirmed by the school. Keep your code private: anyone with it can use the voucher.</p>
            </div>}
            {reservations.length > 0 && <div className="gift-booking">
              <h2>Credit reserved at checkout</h2><p>An unfinished checkout is holding part or all of this gift. Cancel it to make the credit available again.</p>
              {reservations.map((r) => <div className="gift-reservation" key={r.order_id}><span>{giftMoney(r.amount_cents)} CAD reserved</span><button disabled={busy} onClick={() => void cancel(r.order_id)} className="gift-text-button">Cancel unfinished checkout</button></div>)}
            </div>}
            <p className="gift-help">Need a hand with your gift? <Link to="/contact">Contact the school</Link>.</p>
          </aside>
        </div>
      </div>
    </main>
    <SiteFooter showLeadForm={false} />
  </>;
}
