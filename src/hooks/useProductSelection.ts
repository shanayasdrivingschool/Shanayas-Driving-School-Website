import { readNavigationChoice, rememberNavigationArea } from "@/lib/navigationState";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { validPricedLocation, defaultBookingLocation, type BookingSelection } from "@/lib/bookingNavigation";

const prefix = "shanayas-product-selection-v1:";
const read = (key: string): Partial<BookingSelection> => {
  try { return JSON.parse(sessionStorage.getItem(prefix + key) ?? "{}"); } catch { return {}; }
};
const bounded = (value: unknown, fallback: number, max: number) => {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.min(max, Math.floor(number)) : fallback;
};

/** Non-personal choices survive details, refresh and back/forward. URL choices win. */
export function useProductSelection(key: string, defaultDuration?: 60 | 90) {
  const [params, setParams] = useSearchParams();
  const saved = read(key) ?? {};
  const durationValue = Number(params.get("duration") ?? saved.duration ?? defaultDuration);
  const location = validPricedLocation(params.get("location")) || validPricedLocation(readNavigationChoice().location) || validPricedLocation(saved.location) || defaultBookingLocation;
  const duration = durationValue === 60 || durationValue === 90 ? durationValue : defaultDuration;
  const quantity = Math.max(1, bounded(params.get("quantity") ?? saved.quantity ?? 1, 1, 20));
  const lessons = bounded(params.get("lessons") ?? saved.lessons ?? 0, 0, 10);
  useEffect(() => {
    try { sessionStorage.setItem(prefix + key, JSON.stringify({ location, duration, quantity, lessons })); } catch { /* URL choices still work. */ }
  }, [key, location, duration, quantity, lessons]);
  const update = (name: string, value: string | number) => setParams(current => {
    const next = new URLSearchParams(current);
    // Include the full restored selection so subsequent Back navigation is deterministic.
    next.set("location", location);
    if (duration) next.set("duration", String(duration));
    next.set("quantity", String(quantity));
    next.set("lessons", String(lessons));
    next.set(name, String(value));
    return next;
  }, { replace: true });
  return { location, duration, quantity, lessons, setLocation: (value: string) => { rememberNavigationArea(value); update("location", value); }, setDuration: (value: 60 | 90) => update("duration", value), setQuantity: (value: number) => update("quantity", value), setLessons: (value: number) => update("lessons", value) };
}
