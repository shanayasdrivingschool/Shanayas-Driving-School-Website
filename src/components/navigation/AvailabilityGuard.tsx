import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { isNavigationArea, navigationHref, readNavigationChoice } from "@/lib/navigationState";
import { validPricedLocation } from "@/lib/bookingNavigation";

/** Unpriced service areas require a quote instead of inheriting an office price. */
export default function AvailabilityGuard({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);
  const area = params.get("location") || readNavigationChoice().location;
  if (isNavigationArea(area) && !validPricedLocation(area)) {
    const target = new URL(navigationHref(pathname, area), "https://navigation.invalid");
    for (const [key, value] of params) if (/^(utm_[a-z_]+|gclid|gbraid|wbraid|fbclid|ref)$/.test(key)) target.searchParams.set(key, value);
    return <Navigate to={target.pathname + target.search + target.hash} replace />;
  }
  return <>{children}</>;
}
