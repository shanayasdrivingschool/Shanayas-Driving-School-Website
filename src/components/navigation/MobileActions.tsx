import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import { Phone, MessageCircle, CalendarDays, ArrowRight } from "lucide-react";
import { NavigationLink } from "./NavigationLink";
import { trackNavigation } from "@/lib/navigationAnalytics";

const showMobileActions = (path: string) => !/^\/(?:cart|checkout|apply|thank-you|admin|seo|affiliate|lp|free-trial|beginner-driving-lessons-victoria|parking-simulator|careers\/apply|careers\/dashboard)(?:\/|$)/.test(path);
export default function MobileActions() {
  const { pathname, search } = useLocation();
  const visible = showMobileActions(pathname) && !/^\/packages\/?$/.test(pathname);
  useEffect(() => { document.body.toggleAttribute("data-mobile-navigation", visible); return () => document.body.removeAttribute("data-mobile-navigation"); }, [visible]);
  if (!visible || typeof document === "undefined") return null;
  const productPath = /^\/(courses|packages)\/[^/]+\/?$/.test(pathname) ? `${pathname}${search}#product-location` : "/courses/";
  return createPortal(<nav aria-label="Quick booking actions" className="site-mobile-actions fixed inset-x-0 bottom-0 z-[90] grid grid-cols-4 gap-1 border-t border-slate-200 bg-white px-2 pt-2 shadow-lg md:hidden">
    <a href="tel:+12505423673" onClick={() => trackNavigation("phone_click", "mobile_bottom", "tel:+12505423673")} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold text-[#1d52a1]"><Phone size={19} />Call</a>
    <a href="https://wa.me/12505423673" target="_blank" rel="noopener noreferrer" onClick={() => trackNavigation("message_click", "mobile_bottom", "https://wa.me/12505423673")} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold text-[#1d52a1]"><MessageCircle size={19} />Message</a>
    <NavigationLink to="/free-trial/" placement="mobile_bottom_trial" className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-xs font-bold text-[#1d52a1]"><CalendarDays size={19} />Free Trial</NavigationLink>
    <NavigationLink to={productPath} placement="mobile_bottom_booking" className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl bg-[#E6242A] text-xs font-bold text-white"><ArrowRight size={19} />Book Now</NavigationLink>
  </nav>, document.body);
}
