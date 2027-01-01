import { forwardRef, useSyncExternalStore } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { areaFromPath, rememberNavigationArea, navigationHref, NAVIGATION_STATE_EVENT, readNavigationChoice } from "@/lib/navigationState";
import { trackNavigation } from "@/lib/navigationAnalytics";
const subscribe = (callback: () => void) => { window.addEventListener(NAVIGATION_STATE_EVENT, callback); return () => window.removeEventListener(NAVIGATION_STATE_EVENT, callback); };
const useNavigationArea = () => useSyncExternalStore(subscribe, () => readNavigationChoice().location, () => "");
type Props = LinkProps & { placement?: string; preserveContext?: boolean };
export const NavigationLink = forwardRef<HTMLAnchorElement, Props>(function NavigationLink({ to, onClick, placement, preserveContext = true, ...props }, ref) {
  const area = useNavigationArea();
  const href = typeof to === "string" && preserveContext ? navigationHref(to, area) : to;
  return <Link {...props} ref={ref} to={href} onClick={event => { if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && typeof to === "string") { const selectedArea = areaFromPath(to.split(/[?#]/)[0]); if (selectedArea) { rememberNavigationArea(selectedArea); trackNavigation("location_selection", placement || "content", to); } } if (placement) trackNavigation("link_click", placement, typeof href === "string" ? href : href.pathname); onClick?.(event); }} />;
});
