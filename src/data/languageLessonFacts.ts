import { instructorLanguages } from "./lessonLanguages";
import { STANDARD_SIXTY_MINUTE_RATE, STANDARD_NINETY_MINUTE_RATE } from "./coursePricing";
import { BRANCH_PHONE } from "./branchContactInfo";

const dollars = (amount: number) => `$${amount.toLocaleString("en-CA", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const standardLanguageLessonRates = [
  { duration: "60-minute individual lesson", price: `${dollars(STANDARD_SIXTY_MINUTE_RATE)} CAD + GST` },
  { duration: "90-minute individual lesson", price: `${dollars(STANDARD_NINETY_MINUTE_RATE)} CAD + GST` },
];
export const languageLessonPriceNote = "These are standard individual lesson rates for our standard service areas. Packages, fixed-price services, other areas and promotions have their own terms. Confirm the language, duration, any travel charges and full itemised price for your booking.";
export const languageLessonOverview = (language?: string) => {
  const names = instructorLanguages.map(item => item.name);
  const languageText = language ?? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `Shanaya’s Driving School offers ${languageText} driving lessons in Victoria and Langford, subject to instructor availability. Lesson options include Class 7 learner and novice support and Class 5 road-test preparation where that test is required. Training uses automatic dual-control vehicles. Call ${BRANCH_PHONE} to discuss your language, experience and preferred lesson times.`;
};
export const languageLessonDetailFaqs = [
  { question: "What do standard driving lessons cost?", answer: `Our standard individual rates are ${dollars(STANDARD_SIXTY_MINUTE_RATE)} CAD plus GST for 60 minutes and ${dollars(STANDARD_NINETY_MINUTE_RATE)} CAD plus GST for 90 minutes in our standard service areas. Confirm language availability, any travel charges and the full quote before booking. Packages, fixed-price services and promotions have separate conditions.` },
  { question: "Which lesson types and vehicles can I ask about?", answer: "We offer Class 7 learner and novice support, Class 5 road-test preparation where required, and beginner, refresher and confidence lessons using automatic dual-control vehicles. Tell us your licence stage and preferred language so we can confirm a suitable instructor and arrangement." },
  { question: "Can I request pickup for a language-supported lesson?", answer: "Yes. Share your exact pickup address or preferred meeting point, language and dates. Pickup depends on the location, instructor, lesson and schedule. Confirm the arrangement and any travel charges before paying; a language enquiry does not reserve a pickup or lesson." },
];
