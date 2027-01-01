import { optionalExtrasById } from "@/data/optionalExtras";
import { readNavigationChoice } from "./navigationState";
import { courseCatalogById } from "@/data/courseCatalog";
import { packageCatalogById } from "@/data/packageCatalog";
import { roadTestLocationOptions } from "@/data/serviceLocations";
import { enquiryTopics } from "./bookingNavigation";

export function bookingEnquiryContext(pathname: string, search: string) {
  const params = new URLSearchParams(search);
  const topicId = params.get("enquiry") ?? "";
  const topic = Object.prototype.hasOwnProperty.call(enquiryTopics, topicId) ? enquiryTopics[topicId] : undefined;
  const productMatch = pathname.match(/^\/(courses|packages)\/([a-z0-9-]+)\/?$/);
  const courseId = params.get("course") ?? (productMatch?.[1] === "courses" ? productMatch[2] : "");
  const packageId = params.get("package") ?? (productMatch?.[1] === "packages" ? productMatch[2] : "");
  const course = Object.prototype.hasOwnProperty.call(courseCatalogById, courseId) ? courseCatalogById[courseId] : undefined;
  const pkg = Object.prototype.hasOwnProperty.call(packageCatalogById, packageId) ? packageCatalogById[packageId] : undefined;
  const extraId = params.get("extra") || "";
  const extra = Object.prototype.hasOwnProperty.call(optionalExtrasById, extraId) ? optionalExtrasById[extraId] : undefined;
  const areaId = params.get("location") ?? (readNavigationChoice().location || pathname.replace(/^\/driving-lessons-/, "").replace(/\/$/, ""));
  const enquiryAreas: Record<string, string> = { "view-royal": "View Royal", esquimalt: "Esquimalt", "oak-bay": "Oak Bay" };
  const area = roadTestLocationOptions.find(item => item.id === areaId)?.name ?? (Object.prototype.hasOwnProperty.call(enquiryAreas, areaId) ? enquiryAreas[areaId] : undefined);
  const selectedCourse = topic?.course ?? (courseId.includes("mock") ? "Mock Road Test" : (courseId.includes("road-test") || extraId === "car-rental") ? "Road Test Package" : pkg || courseId === "beginner-driving-course" ? "Beginners Driving Package" : course || extra ? "Single Lesson or Refresher" : "");
  const details = [topic?.label, course?.title, pkg?.title, extra?.title, area ? `Preferred area: ${area}` : ""].filter(Boolean);
  return { selectedCourse, message: details.length ? ` Enquiry context: ${details.join("; ")}. Availability and final booking terms require confirmation.` : "" };
}
