import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import type { LessonDurationMinutes } from "@/data/productTypes";
import { readBookingLocation, rememberBookingLocation, validBookingLocation, readBookingDuration, rememberBookingDuration } from "@/lib/roadTestBooking";

/** Only service/location/duration go in navigation state; never contact details. */
export function useRoadTestSelection(courseId: string) {
  const [params, setParams] = useSearchParams();
  const locationId = params.has("location") ? validBookingLocation(params.get("location") ?? "") : readBookingLocation();
  const rawDuration = Number(params.get("duration"));
  const duration = rawDuration === 60 || rawDuration === 90 ? rawDuration : readBookingDuration(courseId);
  useEffect(() => { if (params.has("location")) rememberBookingLocation(locationId); }, [params, locationId]);
  useEffect(() => { if (rawDuration === 60 || rawDuration === 90) rememberBookingDuration(courseId, rawDuration); }, [courseId, rawDuration]);
  const addOnLessonCount = Math.min(10, Math.max(0, Math.floor(Number(params.get("lessons")) || 0)));
  const setAddOnLessonCount = (value: number) => setParams(current => { const next = new URLSearchParams(current); next.set("lessons", String(value)); return next; });
  const setLocationId = (value: string) => {
    rememberBookingLocation(value);
    setParams(current => { const next = new URLSearchParams(current); next.set("location", validBookingLocation(value)); return next; });
  };
  const setDuration = (value: LessonDurationMinutes) => {
    rememberBookingDuration(courseId, value);
    setParams(current => { const next = new URLSearchParams(current); next.set("duration", String(value)); return next; });
  };
  return { locationId, setLocationId, duration, setDuration, addOnLessonCount, setAddOnLessonCount };
}
