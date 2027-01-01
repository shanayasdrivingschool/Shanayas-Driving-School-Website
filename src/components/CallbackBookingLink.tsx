import { Link, useLocation } from "react-router-dom";
import { CalendarDays } from "lucide-react";
export default function CallbackBookingLink() {
  const { pathname }=useLocation();
  return <Link to={`/book-callback?from=${encodeURIComponent(pathname)}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1d52a1] underline underline-offset-4"><CalendarDays className="h-4 w-4" aria-hidden="true"/>Choose a callback date & time</Link>;
}
