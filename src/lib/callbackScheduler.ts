import { ensureSupabaseClient, requireAdminUser } from "@/lib/adminAccess";
export const CALLBACK_TIMEZONE = "America/Vancouver";
// Victoria adopted permanent UTC-7 in March 2026. Older browser tzdata still
// applies a winter rollback, so use the verified fixed offset for current calls.
// https://news.gov.bc.ca/releases/2026AG0013-000209
const displayZone = (iso: string) => new Date(iso).getTime() >= Date.parse("2026-03-08T10:00:00Z") ? "Etc/GMT+7" : CALLBACK_TIMEZONE;
export type CallbackSlot = { startsAt: string; endsAt: string };
export type CallbackConfirmation = CallbackSlot & { id: string; status: string };
export type CallbackAvailability = { enabled: boolean; timezone: string; durationMinutes: number; today: string; lastDate: string; slots: CallbackSlot[] };
export type CallbackSettings = { id: boolean; enabled: boolean; timezone: string; weekdays: number[]; start_hour: number; end_hour: number; duration_minutes: number; notice_minutes: number; horizon_days: number };
export type CallbackBooking = { id: string; lead_id: string; starts_at: string; ends_at: string; status: "scheduled" | "completed" | "cancelled" | "no_show"; notes: string; revision: number; leads: { full_name: string | null; phone: string | null; email: string | null; source_page: string; payload: Record<string, unknown> | null } };
export const callbackDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: displayZone(iso), year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
export const callbackTime = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: displayZone(iso), hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso)).replace("GMT-7", "PCT");
export const callbackDateTime = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: displayZone(iso), weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(iso)).replace("GMT-7", "PCT");
export async function getCallbackAvailability(): Promise<CallbackAvailability> {
  const { data, error } = await ensureSupabaseClient().rpc("get_callback_availability");
  if (error || !data) throw new Error("Callback times could not be loaded. Please try again or call 250-542-3673.");
  return data;
}
export async function getAdminCallbacks(from: string, to: string, status: string) {
  const { client } = await requireAdminUser();
  // Day boundaries are filtered once more in Victoria time by the UI.
  const rows: CallbackBooking[] = [];
  for (let offset=0; offset<10000; offset+=500) {
    let q = client.from("callback_bookings").select("*,leads(full_name,phone,email,source_page,payload)")
      .gte("starts_at",`${from}T00:00:00Z`).lt("starts_at",new Date(new Date(`${to}T00:00:00Z`).getTime()+2*86400000).toISOString()).order("starts_at").order("id").range(offset,offset+499);
    if (status !== "all") q = q.eq("status", status);
    const { data, error } = await q;
    if (error) throw new Error("Unable to load callbacks. Please retry.");
    rows.push(...data as CallbackBooking[]);
    if (data.length<500) return rows.filter(b=>callbackDay(b.starts_at)>=from && callbackDay(b.starts_at)<=to);
  }
  throw new Error("Too many callbacks in this range. Choose a shorter date range.");
}
export async function getCallbackSettings() {
  const { client } = await requireAdminUser();
  const [settings, closed] = await Promise.all([client.from("callback_settings").select("*").single(),client.from("callback_closed_dates").select("*").order("day")]);
  if (settings.error || closed.error) throw new Error("Unable to load callback availability settings.");
  return { settings: settings.data as CallbackSettings, closed: closed.data as {day:string;reason:string}[] };
}
export async function saveCallbackSettings(settings: CallbackSettings) {
  const { client }=await requireAdminUser();
  const { error }=await client.from("callback_settings").update(settings).eq("id",true);
  if(error) throw new Error("Settings could not be saved. Check days, hours and notice period.");
}
export async function setCallbackClosedDate(day:string, reason:string, remove=false) {
  const { client }=await requireAdminUser();
  const {error}=await (remove ? client.from("callback_closed_dates").delete().eq("day",day) : client.from("callback_closed_dates").insert({day,reason}));
  if(error) throw new Error("Unable to update the closed date. It may already exist.");
}
export async function updateCallbackBooking(booking:CallbackBooking,status:CallbackBooking["status"],notes:string,start?:string) {
  const {client}=await requireAdminUser();
  const {error}=await client.rpc("update_callback_booking",{p_id:booking.id,p_revision:booking.revision,p_status:status,p_notes:notes,p_start:start||null});
  if(error) {
    if(error.message.includes("slot_unavailable")) throw new Error("That time is no longer available. Refresh and choose another.");
    if(error.message.includes("changed_reload")) throw new Error("Another administrator updated this callback. Reload before saving.");
    if(error.message.includes("choose_new_time")) throw new Error("Choose a new available time to restore this callback.");
    throw new Error("The callback could not be updated. Refresh and try again.");
  }
}
const icsDate = (iso:string) => new Date(iso).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
export function callbackCalendarFile(booking:CallbackConfirmation) {
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Shanayas Driving School//Callbacks//EN","BEGIN:VEVENT",`UID:${booking.id}@shanayasdrivingschool.com`,`DTSTAMP:${icsDate(new Date().toISOString())}`,`DTSTART:${icsDate(booking.startsAt)}`,`DTEND:${icsDate(booking.endsAt)}`,"SUMMARY:Callback with Shanaya's Driving School","DESCRIPTION:We will call the phone number you provided. To change this callback call +1 250-542-3673. This is not a driving lesson.","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
export function downloadCallbackCalendar(booking:CallbackConfirmation) {
  const url=URL.createObjectURL(new Blob([callbackCalendarFile(booking)],{type:"text/calendar;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="shanayas-callback.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
