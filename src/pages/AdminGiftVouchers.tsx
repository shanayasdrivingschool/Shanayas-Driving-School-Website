import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Gift, ExternalLink, QrCode } from "lucide-react";
import { toast } from "sonner";
import AdminPortalShell from "@/components/admin/AdminPortalShell";
import GiftVoucherQr from "@/components/admin/GiftVoucherQr";
import { getAdminGiftVouchers, giftLink, giftMoney, issueGiftVoucher, setGiftActive, type GiftVoucher } from "@/lib/giftVoucherService";
import { packageCatalog } from "@/data/packageCatalog";
import { serviceLocations } from "@/data/serviceLocations";
import { buildCartItems, getCartPricingSummary } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const fieldClass = "mt-2 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm";
export default function AdminGiftVouchers() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin-gift-vouchers"], queryFn: getAdminGiftVouchers });
  const [kind, setKind] = useState<"credit" | "package">("credit");
  const [amount, setAmount] = useState("100");
  const [packageId, setPackageId] = useState("fresh-start");
  const [customTitle, setCustomTitle] = useState("");
  const [lessonCount, setLessonCount] = useState("1");
  const [location, setLocation] = useState("langford");
  const [duration, setDuration] = useState<60 | 90>(90);
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [issued, setIssued] = useState<GiftVoucher | null>(null);
  const [qrGift, setQrGift] = useState<GiftVoucher | null>(null);
  const isCustomPackage = packageId === "custom-lessons";
  const selection = buildCartItems([{ itemType: isCustomPackage ? "course" : "package", productId: isCustomPackage ? "make-your-own-class" : packageId, locationId: location, quantity: isCustomPackage ? Number(lessonCount) || 1 : 1,
    customization: { lessonDurationMinutes: duration } }]);
  const packageTotal = getCartPricingSummary(selection).total;

  async function issue(event: FormEvent) {
    event.preventDefault();
    const cents = Math.round(Number(amount) * 100);
    if (kind === "credit" && (!Number.isFinite(cents) || cents < 1 || cents > 100000000)) {
      toast.error("Enter a credit amount between $0.01 and $1,000,000 CAD."); return;
    }
    if (kind === "package" && isCustomPackage && (!customTitle.trim() || !Number.isInteger(Number(lessonCount)) || Number(lessonCount) < 1 || Number(lessonCount) > 20)) {
      toast.error("Enter a package name and a whole lesson count from 1 to 20."); return;
    }
    setBusy(true);
    try {
      const gift = await issueGiftVoucher({ kind, amount_cents: kind === "credit" ? cents : Math.round(packageTotal * 100),
        package_id: kind === "package" ? packageId : null,
        package_title: kind === "package" ? (isCustomPackage ? customTitle.trim() : packageCatalog.find((p) => p.id === packageId)?.title) : null,
        lesson_count: kind === "package" && isCustomPackage ? Number(lessonCount) : null,
        location_id: kind === "package" ? location : null, duration_minutes: kind === "package" ? duration : null,
        recipient_name: recipient.trim(), sender_name: sender.trim(), message: message.trim(), details: details.trim() });
      setIssued(gift); setRecipient(""); setSender(""); setMessage(""); setDetails("");
      await client.invalidateQueries({ queryKey: ["admin-gift-vouchers"] });
      toast.success("Gift voucher issued.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Unable to issue gift voucher."); }
    finally { setBusy(false); }
  }
  async function copy(gift: GiftVoucher) {
    try { await navigator.clipboard.writeText(giftLink(gift.code)); toast.success("Gift link copied."); }
    catch { toast.error("Could not copy. Select and copy the voucher code instead."); }
  }
  async function toggle(gift: GiftVoucher) {
    setBusy(true);
    try { await setGiftActive(gift.id, !gift.is_active); await client.invalidateQueries({ queryKey: ["admin-gift-vouchers"] }); }
    catch { toast.error("Unable to update voucher."); }
    finally { setBusy(false); }
  }
  const gifts = query.data?.filter((g) => `${g.code} ${g.recipient_name} ${g.sender_name} ${g.package_title || ""}`.toLowerCase().includes(search.toLowerCase())) || [];
  return <AdminPortalShell pageTitle="Gift vouchers" pageDescription="Issue lesson credit or a package, then copy the private gift link to share with the recipient.">
    <form className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6" onSubmit={issue}>
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Gift size={20} /> Issue a gift voucher</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">Gift type<select className={fieldClass} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}><option value="credit">Credit amount (CAD)</option><option value="package">Driving package</option></select></label>
        {kind === "credit" ? <label className="text-sm font-medium">Credit amount (CAD)<Input className={fieldClass} type="number" min="0.01" max="1000000" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} /></label> : <>
          <label className="text-sm font-medium">Package<select className={fieldClass} value={packageId} onChange={(e) => setPackageId(e.target.value)}>{packageCatalog.filter((p) => p.id !== "checkout-demo").map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}<option value="custom-lessons">Custom package / lessons</option></select></label>
          {isCustomPackage && <>
            <label className="text-sm font-medium">Custom package name<Input className={fieldClass} required maxLength={160} placeholder="e.g. Birthday lesson bundle" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} /></label>
            <label className="text-sm font-medium">Lesson count<Input className={fieldClass} type="number" min={1} max={20} step={1} required value={lessonCount} onChange={(e) => setLessonCount(e.target.value)} /></label>
          </>}
          <label className="text-sm font-medium">Location<select className={fieldClass} value={location} onChange={(e) => setLocation(e.target.value)}>{serviceLocations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
          <label className="text-sm font-medium">Lesson duration<select className={fieldClass} value={duration} onChange={(e) => setDuration(Number(e.target.value) as 60 | 90)}><option value={90}>90 minutes</option><option value={60}>60 minutes</option></select></label>
        </>}
        <label className="text-sm font-medium">Recipient name (optional)<Input className={fieldClass} maxLength={120} value={recipient} onChange={(e) => setRecipient(e.target.value)} /></label>
        <label className="text-sm font-medium">From (optional)<Input className={fieldClass} maxLength={120} value={sender} onChange={(e) => setSender(e.target.value)} /></label>
        <label className="text-sm font-medium sm:col-span-2">Gift message (optional)<Textarea className="mt-2" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
        <label className="text-sm font-medium sm:col-span-2">Included services and arrangements{kind === "credit" ? " (optional)" : ""}<Textarea className="mt-2" rows={3} maxLength={4000} required={kind === "package"} placeholder="Describe the confirmed inclusions the recipient should see." value={details} onChange={(e) => setDetails(e.target.value)} /></label>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{kind === "credit" ? "Unused credit remains available for future bookings. Credit is applied after checkout tax." : `Covers ${isCustomPackage ? `${lessonCount} lessons in one package booking` : "one package booking"} with ${duration}-minute lessons at the selected location, including checkout tax. Current catalogue total: ${giftMoney(Math.round(packageTotal * 100))} CAD. Confirm the package inclusions before issuing.`} Issuing creates usable value immediately; it does not collect payment. These fields are visible to anyone with the gift code.</p>
      <Button className="mt-5 min-h-11" disabled={busy}>{busy ? "Saving…" : "Issue gift voucher"}</Button>
    </form>
    {issued && <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-semibold" role="status">Gift voucher issued</h2>
          <p className="my-3 break-all font-mono text-sm">{issued.code}</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => void copy(issued)}><Copy size={16} className="mr-2" />Copy gift link</Button>
            <a className="inline-flex min-h-11 items-center gap-2 text-sm underline" href={giftLink(issued.code)} target="_blank" rel="noreferrer"><ExternalLink size={16} />View gift</a>
          </div>
          <p className="mt-4 max-w-sm text-sm text-slate-600">Share the QR code with the recipient. Anyone with it can view and use this voucher.</p>
        </div>
        <div className="shrink-0"><GiftVoucherQr code={issued.code} /></div>
      </div>
    </section>}
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Issued vouchers</h2>
      <label className="mt-4 block text-sm" htmlFor="gift-search">Search vouchers</label><Input id="gift-search" className="my-2 max-w-lg" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Code, recipient, sender or package" />
      {query.isLoading ? <p className="py-6">Loading vouchers…</p> : query.isError ? <p role="alert" className="py-6 text-red-700">Unable to load gift vouchers. Check that the gift voucher migration is installed.</p> : gifts.length === 0 ? <p className="py-6 text-slate-500">No matching gift vouchers.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[660px] text-left text-sm"><thead><tr className="border-b text-slate-500">{["Gift", "Recipient", "Remaining", "Status", "Actions"].map((title) => <th className="py-4 pr-4 font-medium" key={title}>{title}</th>)}</tr></thead><tbody>{gifts.map((gift) => <tr className="border-b" key={gift.id}>
        <td className="py-4 pr-4"><p className="font-medium">{gift.kind === "credit" ? `${giftMoney(gift.original_cents)} CAD credit` : gift.package_title}</p>{gift.lesson_count && <p className="mt-1 text-slate-600">{gift.lesson_count} lessons × {gift.duration_minutes} minutes</p>}<p className="mt-1 max-w-64 break-all font-mono text-xs text-slate-500">{gift.code}</p></td>
        <td className="pr-4">{gift.recipient_name || "—"}</td><td className="pr-4">{gift.kind === "credit" ? `${giftMoney(gift.balance_cents)} CAD` : gift.balance_cents > 0 ? "1 package" : "Redeemed"}</td>
        <td className="pr-4">{!gift.is_active ? "Inactive" : gift.balance_cents === 0 ? "Redeemed" : "Active"}</td>
        <td className="py-3"><div className="flex flex-col items-start"><button className="min-h-11 text-blue-800 underline" onClick={() => void copy(gift)}>Copy gift link</button><button className="inline-flex min-h-11 items-center gap-2 text-blue-800 underline" onClick={() => setQrGift(gift)} aria-label={`View QR code for ${gift.code}`}><QrCode size={16} aria-hidden="true" />QR code</button><a className="inline-flex min-h-11 items-center text-blue-800 underline" href={giftLink(gift.code)} target="_blank" rel="noreferrer">View details / reserved credit</a><button className="min-h-11 text-slate-600 underline" disabled={busy} onClick={() => void toggle(gift)}>{gift.is_active ? "Deactivate" : "Activate"}</button></div></td>
      </tr>)}</tbody></table></div>}
      <p className="mt-4 text-xs text-slate-500">Showing up to 500 latest vouchers. Remaining balances include credit reserved in unfinished checkouts; open details to view or release it. Deactivation stops new use; existing checkout reservations remain valid.</p>
    </section>
    <Dialog open={Boolean(qrGift)} onOpenChange={(open) => { if (!open) setQrGift(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gift voucher QR code</DialogTitle>
          <DialogDescription>Share this QR code to open the voucher’s credit or package details.</DialogDescription>
        </DialogHeader>
        {qrGift && <>
          <p className="break-all text-center font-mono text-xs text-slate-600">{qrGift.code}</p>
          <GiftVoucherQr code={qrGift.code} />
        </>}
      </DialogContent>
    </Dialog>
  </AdminPortalShell>;
}
