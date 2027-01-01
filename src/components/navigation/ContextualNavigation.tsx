import { useLocation } from "react-router-dom";
import { packageCatalog } from "@/data/packageCatalog";
import { areaFromPath, readNavigationChoice } from "@/lib/navigationState";
import { NavigationLink } from "./NavigationLink";
import { CAR_AVAILABILITY_HREF } from "@/data/navigation";

export default function ContextualNavigation() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  let links: [string, string][] = [];
  if (path.startsWith("/courses/")) {
    const id = path.split("/").pop();
    links = packageCatalog.filter(item => item.includedCourseIds.includes(id)).map(item => [item.title, `/packages/${item.id}`]);
    links.push(["Compare lesson prices", "/pricing/"], ["Find My Course", "/course-quiz"], ["Request a Free Trial", "/free-trial/"], ["Ask about this course", `/contact?course=${id}#contact-enquiry`]);
  } else if (path.startsWith("/packages")) links = [["Compare packages", "/packages/"], ["Build Your Own Package", "/packages#custom-package-builder"], ["Payment plans", "/payment-plan-options/"]];
  else if (areaFromPath(path)) links = [["Browse driving lessons", "/courses/"], ["Lesson prices", "/pricing/"], ["Road-test services", "/road-test-prep/"], ["Request a Free Trial", "/free-trial/"], ["Ask about availability", "/contact?enquiry=lesson-goals#contact-enquiry"]];
  else if (path.startsWith("/blog/")) {
    const subject = path.includes("parking") ? ["Parking lessons", "/courses/parking-course"] : /road-test|test-day/.test(path) ? ["Road-test preparation", "/road-test-prep/"] : /newcom|canada/.test(path) ? ["New to Canada lessons", "/courses/new-to-canada"] : ["Find a course for your goals", "/course-quiz"];
    links = [subject as [string, string], ["Knowledge test guide", "/knowledge-test-guide"], ["More driving articles", "/blog/"], ["Ask about lessons", "/contact?enquiry=lesson-goals#contact-enquiry"]];
  } else if (/^\/knowledge-test/.test(path)) links = [["Knowledge test guide", "/knowledge-test-guide"], ["Free practice test", "/knowledge-test-practice"], ["Beginner lessons", "/courses/beginner-driving-course"], ["Find My Course", "/course-quiz"]];
  else if (path.startsWith("/multilingual-driving-lessons")) links = [["Choose a course", "/courses/"], ["Language support enquiry", "/multilingual-driving-lessons/#language-enquiry"], ["Request a Free Trial", "/free-trial/"], ["Available languages", "/multilingual-driving-lessons/#language-options"]];
  else if (/^\/road-test/.test(path)) links = [["Road-test preparation", "/road-test-prep/"], ["Check Car Availability", CAR_AVAILABILITY_HREF], ["Compare prices", "/pricing/"]];
  const preferredLanguage = readNavigationChoice().languagePath;
  if (preferredLanguage && links.length && !path.startsWith("/multilingual")) links.push(["Your language information page", preferredLanguage]);
  links = links.filter(([, href]) => href.split(/[?#]/)[0].replace(/\/$/, "") !== path || href.includes("#"));
  if (!links.length) return null;
  return <nav aria-label="Related services and resources" className="border-t border-slate-200 bg-slate-50 px-4 py-8"><div className="mx-auto max-w-6xl"><h2 className="text-xl font-bold text-[#1d52a1]">Explore your next step</h2><ul className="mt-4 flex flex-wrap gap-3">{links.map(([label, href]) => <li key={href}><NavigationLink placement="contextual" to={href} className="inline-flex min-h-11 items-center rounded-full border border-blue-200 bg-white px-5 py-2 text-sm font-semibold text-[#1d52a1] hover:bg-blue-50">{label}</NavigationLink></li>)}</ul></div></nav>;
}
