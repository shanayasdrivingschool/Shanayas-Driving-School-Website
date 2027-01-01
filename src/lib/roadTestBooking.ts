import { readNavigationChoice, rememberNavigationArea } from "./navigationState";
import { calculateCheckoutTotals } from "../../supabase/functions/_shared/checkoutPricing";
import { roadTestLocationOptions, serviceLocationsById } from "@/data/serviceLocations";
import type { LessonDurationMinutes } from "@/data/productTypes";

export const roadTestServices = [
  { id: "lesson-road-test-prep-course", name: "Road-test car and warm-up", action: "Check car availability", description: "Includes one hour of preparation and use of the school car for your ICBC road test." },
  { id: "mock-test-evaluation", name: "Mock road test", action: "Request a mock test", description: "Practise under test conditions and get instructor feedback." },
  { id: "road-test-prep-course", name: "Road-test preparation lesson", action: "Request a preparation lesson", description: "Focused practice with an instructor before your road test." },
] as const;
export type RoadTestServiceId = typeof roadTestServices[number]["id"];
export const isRoadTestService = (id: string): id is RoadTestServiceId => roadTestServices.some(s => s.id === id);
const LOCATION_KEY = "shanayas_booking_location_v1";
const durationKey = (courseId: string) => `shanayas_booking_duration_v1:${courseId}`;
const read = (key: string) => { try { return sessionStorage.getItem(key) ?? ""; } catch { return ""; } };
const write = (key: string, value: string) => { try { sessionStorage.setItem(key, value); } catch { /* URL state still works. */ } };
export const validBookingLocation = (id: string) => roadTestLocationOptions.some(l => l.id === id) ? id : "";
export const readBookingLocation = () => validBookingLocation(readNavigationChoice().location) || validBookingLocation(read(LOCATION_KEY));
export const rememberBookingLocation = (id: string) => { write(LOCATION_KEY, validBookingLocation(id)); rememberNavigationArea(id); };
export const readBookingDuration = (id: string): LessonDurationMinutes | undefined => {
  const value = Number(read(durationKey(id)));
  return value === 60 || value === 90 ? value : undefined;
};
export const rememberBookingDuration = (id: string, value: LessonDurationMinutes) => write(durationKey(id), String(value));
export const roadTestQuote = (id: RoadTestServiceId, locationId: string, duration?: LessonDurationMinutes, addOnLessonCount = 0) => {
  if (!Object.prototype.hasOwnProperty.call(serviceLocationsById, locationId)) return null;
  return calculateCheckoutTotals([{ itemType: "course", productId: id, locationId, quantity: 1, lessonDurationMinutes: duration, addOnLessonCount }]);
};
export const formatCad = (amount: number) => `CA$${amount.toFixed(2).replace(/\.00$/, "")}`;
