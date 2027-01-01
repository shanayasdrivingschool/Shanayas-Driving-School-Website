export type NavigationItem = { label: string; href?: string; description?: string; children?: NavigationItem[]; activePrefixes?: string[] };
const link = (label: string, href: string, description?: string): NavigationItem => ({ label, href, description });
const group = (label: string, children: NavigationItem[]): NavigationItem => ({ label, children });
export const CAR_AVAILABILITY_HREF = "/road-test-vehicle?enquiry=car-availability#car-availability";
export const navigationItems: NavigationItem[] = [
  group("Driving Lessons", [
    group("Popular lessons", [link("All Driving Courses", "/courses/"), link("Beginner Driving Lessons", "/beginner-driving-lessons-victoria/"), link("Nervous Driver Lessons", "/nervous-driver-lessons-victoria/"), link("New to Canada", "/courses/new-to-canada"), link("Refresher Driving Lessons", "/courses/refresher-driving-course"), link("Intensive Driving Course", "/intensive-driving-course/")]),
    group("Specialized training", [link("Defensive Driving", "/courses/defensive-driving-course"), link("Parking Lessons", "/courses/parking-course"), link("Advanced Driving", "/courses/advanced-driving-course"), link("Winter Driving", "/courses/winter-driving-course"), link("Senior Driver Training", "/courses/seniors-driving-course"), link("Make Your Own Class", "/courses/make-your-own-class")]),
    group("Get started", [link("Find My Course", "/course-quiz", "Take the course recommendation quiz"), link("Request Driving Assessment", "/apply"), link("Request a Free Trial", "/free-trial/"), link("Compare Lesson Prices", "/pricing/")]),
  ]),
  group("Road Test", [
    group("Prepare for your test", [link("Road Test Preparation", "/road-test-prep/"), link("Mock Road Test", "/mock-road-test-victoria/"), link("Road Test Readiness Assessment", "/lp/road-test-assessment/"), link("Road Test Confidence Training", "/courses/confidence-booster-course")]),
    group("Test day services", [link("Road Test Car Rental", "/road-test-vehicle/"), link("Road Test Package", "/courses/lesson-road-test-prep-course"), link("Check Car Availability", CAR_AVAILABILITY_HREF, "Request vehicle and pickup confirmation")]),
    group("Additional support", [link("Enhanced Road Assessment", "/courses/seniors-driving-course"), link("Road Test Tips", "/blog/pass-road-test/"), link("Road Test Readiness", "/road-test-readiness-victoria/"), link("Learning Resources", "/blog/")]),
  ]),
  group("Packages & Pricing", [
    group("Pricing", [link("View All Prices", "/pricing/"), link("Compare Packages", "/packages/"), link("Current Offers & Discounts", "/driving-lesson-discounts-victoria/"), link("Payment Plans", "/payment-plan-options/")]),
    group("Driving packages", [link("Fresh Start", "/packages/fresh-start"), link("Skill Builder", "/packages/skill-builder"), link("Final Lap", "/packages/final-lap"), link("Build Your Own Package", "/packages#custom-package-builder")]),
    group("Additional options", [link("Redeem Gift Voucher", "/giftcard/"), link("Ask About Gift Vouchers", "/contact/?enquiry=gift-voucher#contact-enquiry"), link("Find My Course", "/course-quiz")]),
  ]),
  group("Locations", [
    group("Greater Victoria", [link("Victoria", "/driving-lessons/"), link("James Bay", "/locations/victoria-james-bay/"), link("Saanich", "/driving-lessons-saanich"), link("Esquimalt", "/driving-lessons-esquimalt"), link("Oak Bay", "/driving-lessons-oak-bay"), link("View Royal", "/driving-lessons-view-royal")]),
    group("Westshore", [link("Langford", "/locations/langford/"), link("Colwood", "/driving-lessons-colwood"), link("Metchosin", "/driving-lessons-metchosin"), link("Sooke", "/driving-lessons-sooke")]),
    group("Other service areas", [link("Sidney", "/driving-lessons-sidney"), link("Duncan", "/driving-lessons-duncan"), link("Salt Spring Island", "/driving-lessons-salt-spring"), link("View All Service Areas", "/#service-areas")]),
  ]),
  group("Resources", [
    group("Learning tools", [link("Knowledge Test Guide", "/knowledge-test-guide"), link("Free Knowledge Practice Test", "/knowledge-test-practice"), link("Parking Simulator", "/parking-simulator/"), link("BC Driver’s Licence Guide", "/bc-graduated-licensing-program/")]),
    group("Driving resources", [link("Road Test Tips", "/blog/pass-road-test/"), link("Beginner Driving Guides", "/search?q=beginner%20driving%20guide"), link("Newcomer Driver’s Licence Guide", "/blog/newcomers-guide-bc/"), link("Driving School Blog", "/blog/"), link("Frequently Asked Questions", "/faq/")]),
    group("Language support", [link("Multilingual Driving Lessons", "/multilingual-driving-lessons/"), link("Available Language Pages", "/multilingual-driving-lessons/#language-options"), link("Language Support Enquiry", "/multilingual-driving-lessons/#language-enquiry")]),
  ]),
  group("About Us", [
    group("Our school", [link("About Shanaya’s Driving School", "/about/"), link("Meet Our Instructors", "/driving-instructor-victoria/"), link("Why Choose Us", "/#why-choose-us"), link("Our Training Vehicles", "/#training-car")]),
    group("Get in touch", [link("Student Reviews", "/free-trial/#trial-reviews"), link("Contact Us", "/contact/"), link("Frequently Asked Questions", "/faq/")]),
  ]),
];
export const footerGroups: NavigationItem[] = [
  group("Driving school", [link("About Us", "/about/"), link("Meet Our Instructors", "/driving-instructor-victoria/"), link("Student Reviews", "/free-trial/#trial-reviews"), link("Our Training Vehicles", "/#training-car"), link("Locations", "/#service-areas"), link("Contact Us", "/contact/")]),
  group("Services", [link("All Driving Courses", "/courses/"), link("Packages", "/packages/"), link("Pricing", "/pricing/"), link("Free Trial", "/free-trial/"), link("Road Test Preparation", "/road-test-prep/"), link("Mock Road Test", "/mock-road-test-victoria/"), link("Car Rental", "/road-test-vehicle/"), link("Build Your Own Package", "/packages#custom-package-builder"), link("Gift Vouchers", "/giftcard/")]),
  group("Resources", [link("Driving School Blog", "/blog/"), link("Knowledge Test Guide", "/knowledge-test-guide"), link("Practice Test", "/knowledge-test-practice"), link("Parking Simulator", "/parking-simulator/"), link("BC Driver’s Licence Guide", "/bc-graduated-licensing-program/"), link("FAQ", "/faq/"), link("Multilingual Lessons", "/multilingual-driving-lessons/"), link("Course Quiz", "/course-quiz")]),
  group("Business", [link("Careers / Now Hiring", "/careers/"), link("Business Partnerships", "/partnerships/"), link("Ruley Rewards / Affiliate Signup", "/affiliate/signup"), link("Affiliate Login", "/affiliate/login")]),
  group("Legal", [link("Privacy Policy", "/policies/privacy-policy"), link("Terms and Conditions", "/policies/terms-and-conditions"), link("Cancellation and Rescheduling", "/policies/cancellation-and-rescheduling"), link("Student Safety Policy", "/policies/student-safety-policy"), link("Student Service and Road Test Policy", "/policies/student-service-and-road-test-policy"), link("Promotions and Discounts", "/policies/promotions-and-discounts"), link("Instalment Policy", "/policies/installment-policy"), link("All Policies", "/policies/")]),
];
export const flattenNavigation = (items: NavigationItem[]): NavigationItem[] => items.flatMap(item => item.children ? flattenNavigation(item.children) : [item]);

/** Shared utility links appear in several menus; ownership stays unambiguous. */
export function activeNavigationCategory(pathname: string, hash = "") {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/") return hash === "#service-areas" ? "Locations" : ["#why-choose-us", "#training-car"].includes(hash) ? "About Us" : "";
  if (/^\/(?:road-test|mock-road-test|lp\/road-test)/.test(path) || /^\/courses\/(?:road-test-prep-course|mock-test-evaluation|lesson-road-test-prep-course|confidence-booster-course)$/.test(path)) return "Road Test";
  if (/^\/(?:packages|pricing|payment-plan-options|giftcard)(?:\/|$)/.test(path)) return "Packages & Pricing";
  if (/^\/(?:locations\/|driving-lessons(?:-|$))/.test(path)) return "Locations";
  if (/^\/(?:blog|knowledge-test|parking-simulator|multilingual-driving-lessons|bc-graduated-licensing-program)/.test(path)) return "Resources";
  if (/^\/(?:courses|course-quiz|apply|free-trial|beginner-driving-lessons|nervous-driver-lessons|intensive-driving-course)/.test(path)) return "Driving Lessons";
  if (/^\/(?:about|contact|faq|driving-instructor-victoria)(?:\/|$)/.test(path)) return "About Us";
  return "";
}
