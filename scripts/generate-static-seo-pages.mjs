import { renderBranchBody, renderBranchFooter, renderLocationContact } from "./render-branch-pages.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSiteContent } from "./load-site-content.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = process.env.SEO_OUTPUT_DIR
  ? path.resolve(process.env.SEO_OUTPUT_DIR)
  : path.resolve(__dirname, "../public_html");
const sourceIndexPath = path.join(distDir, "index.html");

const siteOrigin = "https://www.shanayasdrivingschool.com";
const siteName = "Shanaya's Driving School";

/* Titles are capped so they do not truncate in search results. The brand suffix
   costs 27 characters, which most page names cannot afford, so it is appended
   only when the finished title still fits. Mirrors withBrand in
   src/components/SeoManager.tsx — assertMetadataInSync fails if they disagree. */
const MAX_TITLE_LENGTH = 50;
const withBrand = (core) => {
  const branded = `${core} | ${siteName}`;
  return branded.length <= MAX_TITLE_LENGTH ? branded : core;
};
const absoluteUrl = (value) => /^https:\/\//i.test(value ?? "")
  ? value
  : `${siteOrigin}${String(value ?? "").startsWith("/") ? value : `/${value ?? ""}`}`;
const defaultImage = `${siteOrigin}/logos/For%20Social%20Media.jpg`;
const defaultDescription =
  "Class 5 and 7 driving lessons, road-test preparation, knowledge-test support, and confidence-building training in Langford, Victoria, and listed B.C. service areas.";

const optionalEnvUrl = (value) => {
  const trimmed = value?.trim();
  return trimmed || null;
};

const socialProfileUrls = [
  "https://www.facebook.com/drivingschoolvictoria",
  "https://www.instagram.com/drivingschoolvictoria",
  optionalEnvUrl(process.env.VITE_X_PROFILE_URL),
  optionalEnvUrl(process.env.VITE_LINKEDIN_PROFILE_URL),
  optionalEnvUrl(process.env.VITE_YOUTUBE_CHANNEL_URL),
].filter(Boolean);

const landingPages = [
  {
    path: "/driving-lessons/",
    title: "ICBC Driving Lessons Victoria BC",
    description:
      "Learn safe, practical driving with professional driving lessons in Victoria, BC. Get personalized instruction for beginners and experienced drivers.",
    image: "https://www.shanayasdrivingschool.com/landing/driving-instructor-victoria.webp",
    faqs: [
      {
        question: "Do I need any driving experience before booking?",
        answer: "No. Lessons can start with basic vehicle control and progress at the student's pace.",
      },
      {
        question: "Are lessons aligned with ICBC road test expectations?",
        answer: "Yes. Lessons build the observation, control, parking, and road judgment habits ICBC examiners expect to see.",
      },
    ],
  },
  {
    path: "/driving-lessons-langford/",
    image: "https://www.shanayasdrivingschool.com/landing/driving-lessons-langford.webp",
  },
  {
    path: "/driving-lessons-colwood/",
    image: "https://www.shanayasdrivingschool.com/landing/driving-lessons-colwood.webp",
  },
  {
    path: "/driving-lessons-saanich/",
    title: "Driving Lessons in Saanich, BC",
    description:
      "Driving lessons in Saanich, BC with road-test-focused coaching and dual-control cars. Practice Douglas, Blanshard, McKenzie and test-centre routes.",
    image: "https://www.shanayasdrivingschool.com/landing/driving-lessons-saanich.webp",
    faqs: [
      {
        question: "Do lessons cover the McKenzie interchange and highway merging?",
        answer:
          "Yes. Once you are ready, lessons include on-ramps, merging, and lane changes at the McKenzie interchange on Highway 1 so you feel confident in Saanich traffic.",
      },
      {
        question: "Are lessons useful for the Victoria-area road test?",
        answer:
          "Yes. Many local road test routes run through Saanich, so practising here builds confidence on the roads, intersections, and parking you are likely to see on test day.",
      },
      {
        question: "Do you teach nervous or first-time drivers in Saanich?",
        answer:
          "Yes. Lessons are paced around each student, so nervous beginners can build control on quiet streets before moving into busier Saanich arterials.",
      },
    ],
  },
  {
    path: "/driving-lessons-view-royal/",
    image: "https://www.shanayasdrivingschool.com/landing/driving-lessons-view-royal.webp",
  },
  {
    path: "/nervous-driver-lessons-victoria/",
    image: "https://www.shanayasdrivingschool.com/landing/nervous-driver-lessons-victoria.webp",
  },
  {
    path: "/road-test-prep/",
    title: "ICBC Road Test Preparation in B.C.",
    description:
      "ICBC road test preparation across Vancouver Island, with mock tests, parking practice, and examiner-style feedback. Find road test prep near your test centre.",
    image: "https://www.shanayasdrivingschool.com/landing/road-test-prep.webp",
    faqs: [
      {
        question: "Which areas do you offer road test prep in?",
        answer:
          "Road test preparation is available across our Vancouver Island service areas, including Victoria, Langford, and the Westshore, based on instructor scheduling.",
      },
      {
        question: "Can I take a mock road test before my ICBC appointment?",
        answer: "Yes. Mock evaluations are available to identify weak spots before the real road test.",
      },
      {
        question: "Do you help with parking practice?",
        answer: "Yes. Parking, backing, low-speed control, and observation habits can all be included.",
      },
    ],
  },
  {
    path: "/road-test-prep-victoria/",
    title: "Road Test Prep Victoria | Get Road-Ready",
    description:
      "Get focused road test prep in Victoria with practical driving guidance, mock tests, and ICBC-focused techniques. Start your road test prep today!",
    image: "https://www.shanayasdrivingschool.com/landing/road-test-prep-victoria.webp",
    faqs: [
      {
        question: "Do you practise on the actual Victoria test routes?",
        answer:
          "Yes. Prep focuses on the Saanich and Victoria test-centre routes and the local conditions examiners look for, so test day feels familiar.",
      },
      {
        question: "Can I take a mock road test first?",
        answer:
          "Yes. A mock evaluation with examiner-style feedback is the best way to see exactly what to improve before your ICBC appointment.",
      },
      {
        question: "Can I use a school car for the Victoria road test?",
        answer:
          "ICBC-approved road test vehicle support may be available when booked in advance and paired with the right preparation.",
      },
    ],
  },
  {
    path: "/mock-road-test-victoria/",
    title: "Mock Road Test Victoria | Practice With Confidence",
    description:
      "Prepare for your ICBC road test with a realistic mock road test in Victoria. Practice key skills and identify areas to improve. Book your mock test today!",
    image: "https://www.shanayasdrivingschool.com/landing/mock-road-test-victoria.webp",
    faqs: [
      {
        question: "What is a mock road test?",
        answer:
          "A mock road test is a full practice run of the ICBC road test on real Victoria and Saanich routes, scored the way an examiner would, followed by feedback on what to improve.",
      },
      {
        question: "How is it different from a lesson?",
        answer:
          "A lesson teaches and practises skills. A mock test evaluates you under test-style conditions with examiner-style scoring, so you get an honest picture of your readiness.",
      },
      {
        question: "When should I book my mock test?",
        answer:
          "Most students book one to two weeks before their ICBC appointment, so there is still time to fix anything the mock test reveals.",
      },
      {
        question: "Can I use the car for the real road test?",
        answer:
          "ICBC-approved road test vehicle support may be available when booked in advance, so you can test in a familiar car.",
      },
    ],
  },
  {
    path: "/road-test-vehicle/",
    title: "Road Test Vehicle Victoria | Test-Day Ready",
    description:
      "Need a reliable vehicle for your ICBC road test? Use a properly equipped road test vehicle and feel prepared on test day. Reserve your vehicle today!",
    image: "https://www.shanayasdrivingschool.com/landing/road-test-vehicle.webp",
    faqs: [
      {
        question: "Can I rent the vehicle without a lesson?",
        answer: "Availability depends on scheduling and readiness. A warm-up or prep lesson is recommended before the appointment.",
      },
      {
        question: "Is the car suitable for an ICBC road test?",
        answer: "The rental option is built around ICBC-approved training vehicles used for student lessons and test-day support.",
      },
    ],
  },
  {
    path: "/intensive-driving-course/",
    title: "Intensive Driving Course in Victoria & Langford, BC",
    description:
      "Build driving skills faster with an intensive driving course in Victoria and Langford. Get focused practice and road test preparation. Book today.",
    image: "https://www.shanayasdrivingschool.com/landing/intensive-driving-course.webp",
    faqs: [
      {
        question: "Can an intensive course guarantee a road test pass?",
        answer: "No course can guarantee a pass, but focused practice can improve readiness, consistency, and confidence.",
      },
      {
        question: "How many lessons do I need?",
        answer: "That depends on current skill level, test timeline, and how much supervised practice happens outside lessons.",
      },
    ],
  },
  {
    path: "/pricing/",
    title: "Pricing & Packages | Shanaya's Driving School",
    description:
      "Standard 60-minute driving lessons are $89 CAD plus GST. An eligible 30% promotion reduces the rate to $62.30. Compare packages and conditions.",
    image: "https://www.shanayasdrivingschool.com/landing/pricing.webp",
    faqs: [
      {
        question: "What is the promotional driving lesson rate?",
        answer:
          "The standard 60-minute rate is $89 CAD plus GST. When the 30% promotion is active and applies to an eligible self-funded booking, the price is $62.30 CAD plus GST for 60 minutes. Confirm eligibility and the final itemised amount before payment.",
      },
      {
        question: "Does every lesson or package cost $62.30 per hour?",
        answer:
          "No. The $62.30 amount is the eligible promotional price for a standard 60-minute lesson after a 30% reduction from $89. Packages, fixed-price courses, sponsored enrolments, road-test vehicle services and other service areas may use different prices.",
      },
      {
        question: "Where can I see current package options?",
        answer: "The packages page lists structured lesson bundles, and the courses page lists individual training options.",
      },
      {
        question: "Do prices vary by location?",
        answer:
          "Yes. Standard and regional rates are $89 for 60 minutes and $133.50 for 90 minutes before GST. Salt Spring Island rates are $109 and $163.50 respectively. Confirm promotional eligibility, pickup availability and the final amount during booking.",
      },
    ],
  },
  {
    path: "/faq/",
    title: "BC Knowledge Test, Road Test & Lesson FAQ",
    description:
      "Verified answers about B.C. Class 7 knowledge and road tests, L and N restrictions, fees, lessons, school licensing, rentals and booking.",
    image: "https://www.shanayasdrivingschool.com/landing/faq.webp",
    /* title, description and faqs are assigned from src/data/siteFaqs.ts after
       the content loader runs — see the faqPage block below. */
  },
  {
    path: "/icbc-approved-driving-school/",
    title: "Licensed Driving School in Langford, BC",
    description:
      "Verify Shanaya's Driving School's Langford listing for Class 5 and 7 driver training, and learn why a licensed school is not the same as an ICBC-approved GLP course.",
    image: "https://www.shanayasdrivingschool.com/landing/driving-lessons-langford.webp",
    faqs: [
      {
        question: "Is Shanaya's Driving School ICBC-approved?",
        answer:
          "That is not the claim made here. ICBC's general directory listed SHANAYA'S DRIVING SCHOOL at 124-2770 Leigh Rd, Langford, BC V9B 4G1 for Class 5 and 7 driver training when checked July 21, 2026. The permitted description used here is \"licensed as a driver training school under the Motor Vehicle Act.\" ICBC says its list is not a recommendation or endorsement.",
      },
      {
        question: "Does Shanaya's offer an ICBC-approved GLP course?",
        answer:
          "Shanaya's did not appear under the exact business name, address or telephone in ICBC's separate approved-GLP school directory when checked July 21, 2026. Do not assume an ordinary lesson has GLP-course approval or qualifies for a GLP benefit; verify the current ICBC directory and the specific course before enrolling.",
      },
      {
        question: "What do Classes 5 and 7 in the directory mean for this page?",
        answer:
          "They are the two entries shown in the record's driver-training field. That field supports the scope recorded for the school, but it does not by itself verify a particular instructor's current licence, a vehicle, a curriculum or an approved GLP course.",
      },
      {
        question: "Is a school mock test an official ICBC road test?",
        answer:
          "No. A lesson, mock test or practice assessment provided by a private school is coaching only. It is not administered by ICBC, does not produce an official ICBC score and cannot determine whether ICBC will issue a licence.",
      },
      {
        question: "How can I verify a school or course before paying?",
        answer:
          "Use ICBC's general school directory, match the exact business identifiers, and ask to see the current school and instructor credentials relevant to your booking. If a GLP-approved course is advertised, also find the school in ICBC's separate approved-GLP directory and confirm that the specific course is the approved offering.",
      },
    ],
  },
  {
    path: "/bc-graduated-licensing-program/",
    title: "B.C. GLP Rules Before & After Oct 19, 2026",
    description:
      "Compare B.C. GLP stages, restrictions and minimum timelines before and from October 19, 2026, including the DRA and restricted Class 5 year.",
    image: "https://www.shanayasdrivingschool.com/landing/bc-graduated-licensing-program.webp",
    faqs: [
      {
        question: "What is the minimum GLP time from October 19, 2026?",
        answer:
          "Assuming immediate transitions, no reset and every condition is met: 48 months for a driver under 25, 42 months for an under-25 driver who qualifies for the approved-course reduction, or 33 months under the new age-25-or-older path. Each total includes the final 12 months with Class 5 restriction 55 and excludes appointment, processing and pre-L time.",
      },
      {
        question: "What is the difference between an L and an N in B.C.?",
        answer:
          "A Class 7L driver must drive with a qualified supervisor seated beside them and follow the L passenger, sign, midnight-to-5 a.m., zero-alcohol-and-drug and electronic-device rules. A Class 7N driver may drive alone but follows the applicable N sign, passenger, zero-alcohol-and-drug and electronic-device rules.",
      },
      {
        question: "How many road tests are in the B.C. GLP?",
        answer:
          "Through October 18, 2026, there are two: a Class 7 road test for the N and a Class 5 road test to exit GLP. From October 19, the Class 7 road test remains, but the second road test is replaced by a DRA criteria check followed by 12 months with Class 5 restriction 55.",
      },
      {
        question: "Is the Driving Record Assessment another test?",
        answer:
          "No. It is ICBC's review of whether the driver has the required uninterrupted non-Learner experience and no specified prohibitions, suspensions, excessive-speed conviction, electronic-device conviction or relevant Criminal Code driving sanction during that period.",
      },
      {
        question: "Do N drivers age 25 or older need an N sign after October 19?",
        answer:
          "Under the rules effective October 19, the N-sign and one-passenger restrictions apply only to Class 7 drivers under 25. A Class 7 driver age 25 or older still follows the zero-alcohol-and-drug and new-driver electronic-device prohibitions.",
      },
      {
        question: "What is restriction 55 on the new Class 5 licence?",
        answer:
          "It requires zero blood alcohol and zero blood drug content while driving for 12 compliant months. It expires automatically, but a specified prohibition or suspension restarts the 12-month period from the date the driver may lawfully drive again.",
      },
      {
        question: "Do regular lessons qualify for the six-month GLP reduction?",
        answer:
          "No. The reduction requires a specific ICBC-approved 32-hour Class 7 GLP course and the other eligibility conditions. Shanaya's was listed in ICBC's general driver-training directory, but its name, phone and Leigh Road address were not found in ICBC's separate approved-GLP-course list when checked July 21, 2026.",
      },
      {
        question: "What happens to a Class 5 road test scheduled for October 19 or later?",
        answer:
          "ICBC says second-road-test appointments scheduled to occur on or after October 19, 2026 will be cancelled and affected drivers will receive an email with next steps. A one-time automatic upgrade is only for drivers ICBC confirms are eligible; follow your ICBC notice.",
      },
      {
        question: "What are the current Class 7 and Class 5 road-test fees?",
        answer:
          "ICBC's fee page listed $35 for a Class 7 road test and $50 for a Class 5 road test when checked July 21, 2026, with licence fees separate. This guide does not state a future DRA fee; check ICBC before your appointment.",
      },
    ],
  },
  {
    path: "/driving-instructor-victoria/",
    title: "Driving Instructor in Victoria, BC",
    description:
      "Looking for a driving instructor in Victoria or Langford? Shanaya's ICBC-licensed instructors give patient, one-on-one lessons in dual-control cars, with pick-up and drop-off across Greater Victoria.",
    image: "https://www.shanayasdrivingschool.com/landing/driving-instructor-victoria.webp",
    faqs: [
      {
        question: "Are your driving instructors licensed?",
        answer:
          "Yes. Every instructor holds a valid ICBC driving-instructor licence and teaches in an insured, dual-control vehicle.",
      },
      {
        question: "Can I request a patient instructor for nervous driving?",
        answer:
          "Yes. Many of our students start out anxious. Our instructors keep lessons calm and judgment-free, starting on quiet streets and building up only when you feel ready.",
      },
      {
        question: "Do you offer lessons in languages other than English?",
        answer:
          "Multi-language instruction is available so you can learn in the language you are most comfortable with. Contact us to confirm availability for your preferred language.",
      },
      {
        question: "Will the same instructor teach all my lessons?",
        answer:
          "We aim to keep you with a consistent instructor throughout your training so each lesson builds on the last, subject to scheduling.",
      },
      {
        question: "Which areas do your instructors cover?",
        answer:
          "Victoria, Langford, Colwood, Saanich, View Royal, Sidney, and nearby communities, with pick-up and drop-off available depending on scheduling.",
      },
    ],
  },
  {
    path: "/driver-education-training/",
    title: "B.C. Driver Education Options",
    description:
      "Compare free ICBC self-study, supervised practice, optional private lessons and the separately approved 32-hour GLP course under B.C.'s 2026 rules.",
    image: "https://www.shanayasdrivingschool.com/landing/driver-education-training.webp",
    faqs: [
      {
        question: "What are the four driver-education options for a new B.C. driver?",
        answer:
          "They are free self-study with ICBC materials, legal practice with a qualified supervisor, optional ordinary lessons from a licensed school, and a separate ICBC-approved 32-hour GLP course. Each serves a different purpose.",
      },
      {
        question: "Are paid driving lessons required for the standard Class 7 path?",
        answer:
          "No. ICBC's standard path requires the official tests, the applicable waiting periods and compliance with licence conditions, including supervised practice while driving as an L. Ordinary professional lessons are an optional source of instruction.",
      },
      {
        question: "Does ICBC require 60 hours of professional lessons?",
        answer:
          "No. ICBC's Tuning Up for Drivers guide says a supervisor should plan to spend about 60 hours helping a new driver prepare for the Class 7 road test. That is preparation guidance, not a statutory minimum or a requirement to buy 60 lesson hours.",
      },
      {
        question: "Are ordinary lessons the same as an ICBC-approved GLP course?",
        answer:
          "No. An ordinary lesson may be offered by a licensed school, but the GLP course and the school offering it require separate ICBC approval. Only the specific approved course can support the conditional course benefit.",
      },
      {
        question: "How many hours are in an approved Class 7 GLP course?",
        answer:
          "At least 32 hours: 16 hours of classroom theory, 12 hours of individual on-road instruction and 4 discretionary hours. ICBC says it must be completed within 365 days while the student has a Class 7L, and the possible six-month N-stage reduction has additional driving-record conditions.",
      },
      {
        question: "What is the Class 7 path through October 18, 2026?",
        answer:
          "The sequence is L after the knowledge and vision tests, at least 12 months of supervised Learner practice, the Class 7 road test for an N, then the applicable N-stage period and a Class 5 road test to exit GLP. The current N minimum is 24 months, potentially 18 months for a driver who qualifies for the approved-course reduction.",
      },
      {
        question: "What changes to driver licensing on October 19, 2026?",
        answer:
          "The Class 7 road test remains, but a Driving Record Assessment replaces the second road test. An eligible driver then has a Class 5 licence with restriction 55 for 12 compliant months. Minimum periods vary by age, record and approved-course eligibility, so confirm your individual transition with ICBC.",
      },
      {
        question: "Is Shanaya's listed for an ICBC-approved GLP course?",
        answer:
          "No matching entry was found under Shanaya's exact name, Leigh Road address or telephone in ICBC's separate approved-GLP directory when checked July 21, 2026. ICBC's general directory did list SHANAYA'S DRIVING SCHOOL in Langford for Class 5 and 7 driver training; that is a licensing record, not ICBC endorsement or GLP-course approval.",
      },
    ],
  },
];

const publicPages = [
  {
    path: "/",
    title: "Driving Lessons in Victoria & Langford, BC",
    description: defaultDescription,
  },
  {
    path: "/courses/",
    title: "Driving Courses in Victoria & Langford, BC",
    description:
      "Explore driving courses in Victoria and Langford, BC, from beginner lessons to road test prep. View courses and book your lesson today.",
  },
  {
    path: "/packages/",
    title: "Driving Lesson Packages in Greater Victoria",
    description:
      "Compare structured driving lesson packages for new drivers, road test preparation, confidence building, and flexible training plans.",
  },
  {
    path: "/about/",
    title: "About Shanaya's Driving School, Victoria BC",
    description:
      "Learn about Shanaya's Driving School, its Langford Class 5 and 7 directory listing, supportive training approach, and student-first instruction.",
  },
  {
    path: "/contact/",
    title: "Contact Shanaya's Driving School",
    description:
      "Contact Shanaya's Driving School to book driving lessons, ask about packages, or get help choosing the right training plan.",
  },
  {
    path: "/apply/",
    title: "Book Driving Lessons | Shanaya's Driving School",
    description:
      "Start your driving lesson booking with Shanaya's Driving School and get matched with training that fits your goals and schedule.",
  },
  {
    path: "/beginner-driving-lessons-victoria/",
    title: "Beginner Driving Lessons in Victoria, BC",
    description:
      "Start beginner driving lessons in Victoria with a free assessment, dual-control training vehicle and clear lesson options.",
    image: `${siteOrigin}/landing/driving-lessons-saanich.webp`,
    canonicalPath: "/lp/beginner-driving-lessons/",
    /* Paid-traffic landing page. It sells the same course as
       /courses/beginner-driving-course and overlaps /driving-lessons, so leaving it
       indexable would put three of our own pages in the same auction. noindex keeps
       it out of organic entirely; follow still lets link equity flow onward. Ads
       Quality Score is unaffected by noindex. */
    robots: "noindex, follow",
  },
  {
    path: "/knowledge-test-practice/",
    title: "ICBC Knowledge Test Practice Victoria & Langford",
    description:
      "Start free ICBC knowledge test practice online for Class 7 and Class 5 drivers in Victoria and Langford. Practice realistic questions and prepare with confidence!",
  },
  {
    path: "/knowledge-test-guide/",
    title: "B.C. Class 7 Knowledge Test Guide",
    description:
      "Current Class 7 guide to ICBC's online and in-person B.C. knowledge test: eligibility, 50 questions, fees, study sources, ID and licence steps.",
  },
  {
    path: "/blog/",
    title: "Driving Tips & Road Test Resources",
    description:
      "Read practical driving tips, ICBC road test guidance, defensive driving advice, and newcomer resources for BC drivers.",
  },
  {
    path: "/payment-plan-options/",
    title: "Driving Lesson Payment Plans in B.C.",
    description:
      "Explore Klarna and Afterpay options for eligible driving lesson purchases. Review provider approval, repayment terms and payment choices at checkout.",
  },
  {
    path: "/courses/beginner-driving-course/",
    title: "Beginner Driving Course Victoria & Langford",
    description:
      "Learn car control, traffic rules, road awareness, and safe driving habits with beginner lessons in Victoria, BC. Start driving with confidence.",
  },
  {
    path: "/courses/knowledge-test-prep-course/",
    title: "ICBC Knowledge Test Prep Victoria & Langford",
    description:
      "Prepare for your ICBC knowledge test with road signs, traffic rules, and practice questions in Victoria and Langford. Build confidence and enrol today.",
  },
  {
    path: "/courses/parking-course/",
    title: "Parking Lessons in Victoria & Langford, BC",
    description:
      "Master parallel parking, stall parking, and low-speed control with parking lessons in Victoria and Langford. Build confidence. Book your lessons today.",
  },
  {
    path: "/courses/make-your-own-class/",
    title: "Custom Driving Lessons in Victoria & Langford",
    description:
      "Choose a custom driving lesson focused on your weak areas and goals in Victoria and Langford. Get personalised coaching. Book your lesson today.",
  },
  {
    path: "/courses/lesson-road-test-prep-course/",
    title: "Road Test Package | Shanaya's Driving School",
    description:
      "Road test preparation and a rental car for your ICBC road test in Victoria BC. Add 60-minute lessons if you want extra practice before test day.",
    robots: "noindex, follow",
  },
  {
    path: "/courses/road-test-prep-course/",
    title: "Road Test Prep Course | Shanaya's Driving School",
    description: "Get focused practice on test routes, key maneuvers, and ICBC road test standards to improve your chances of passing.",
    robots: "noindex, follow",
  },
  {
    path: "/courses/defensive-driving-course/",
    title: "Defensive Driving Course Victoria & Langford",
    description:
      "Improve hazard awareness, risk management, and defensive driving skills in Victoria, BC. Build safer driving habits. Enrol in a course today.",
  },
  {
    path: "/courses/new-to-canada/",
    title: "Driving Course for Newcomers to Canada",
    description:
      "New to Canada? Learn BC road rules, signs, and driving habits with practical lessons in Victoria and Langford. Book your course today.",
  },
  {
    path: "/courses/refresher-driving-course/",
    title: "Refresher Driving Course Victoria & Langford",
    description:
      "Rebuild driving confidence and refresh core skills with refresher driving lessons in Victoria. Get back on the road safely. Book today.",
  },
  {
    path: "/courses/mock-test-evaluation/",
    title: "Mock Road Test Evaluation in Victoria & Langford BC",
    description:
      "Prepare for your road test in Victoria and Langford with a realistic mock test, instructor feedback, and an improvement plan. Book your evaluation today.",
  },
  {
    path: "/courses/confidence-booster-course/",
    title: "Confidence Driving Course Victoria & Langford",
    description:
      "Build confidence behind the wheel with guided driving practice in Victoria and Langford. Improve road comfort and skills with structured lessons. Book today.",
  },
  {
    path: "/courses/advanced-driving-course/",
    title: "Advanced Driving Course Victoria & Langford",
    description:
      "Refine vehicle control, precision driving, traffic strategy, and road safety with advanced driving lessons in Victoria, BC. Enrol today.",
  },
  {
    path: "/courses/winter-driving-course/",
    title: "Winter Driving Course in Victoria & Langford",
    description:
      "Learn snow driving, ice control, and low-visibility skills with a winter driving course in Victoria and Langford. Build confidence. Enrol today.",
  },
  {
    path: "/courses/seniors-driving-course/",
    title: "Enhanced Senior Driver Road Assessment Victoria & Langford",
    description:
      "Refresh safe driving habits, road rules, awareness, and reaction skills with senior driving lessons in Victoria, BC. Book an assessment today.",
  },
  {
    path: "/packages/fresh-start/",
    title: "Fresh Start Driving Package",
    description:
      "A beginner-friendly package focused on essential driving skills, vehicle control, parking techniques, and road test preparation.",
  },
  {
    path: "/packages/skill-builder/",
    title: "Skill Builder Driving Package",
    description:
      "A focused package for drivers with some experience, designed to sharpen key skills, build road confidence, and prepare for the ICBC road test.",
  },
  {
    path: "/packages/final-lap/",
    title: "Final Lap Driving Package",
    description:
      "For drivers with foundational experience who want to refine driving skills, improve confidence, and prepare for more advanced driving scenarios.",
  },
  {
    path: "/extras/car-rental/",
    title: "Car Rental for Road Test Day",
    description: "Book an ICBC-approved training car for road test day when you want to test in a familiar vehicle.",
  },
  {
    path: "/blog/knowledge-test-practice-victoria-what-to-study/",
    title: "ICBC Knowledge Test: What to Study in Victoria",
    description:
      "Use this focused B.C. knowledge-test study map to cover road signs, rules, hazards and practice questions without relying on memorization.",
    type: "article",
    image: `${siteOrigin}/why-choose/knowledge-test-prep.webp`,
    article: {
      headline: "Knowledge Test Practice Victoria: What to Study Before Your ICBC Test",
      section: "Knowledge Test",
      datePublished: "2026-10-08",
      dateModified: "2026-10-08",
    },
  },
  {
    path: "/blog/knowledge-test-practice-victoria-common-questions/",
    title: "How to Answer ICBC Knowledge Test Questions",
    description:
      "Learn a repeatable method for B.C. knowledge-test scenarios, road-sign questions and mistake review without memorizing answer patterns.",
    type: "article",
    image: `${siteOrigin}/course-pictures/knowledge-test-prep-course.jpg`,
    article: {
      headline: "Knowledge Test Practice Victoria: How to Prepare for Common ICBC Test Questions",
      section: "Knowledge Test",
      datePublished: "2026-10-08",
      dateModified: "2026-10-08",
    },
  },
  {
    path: "/blog/knowledge-test-practice-langford-step-by-step/",
    title: "ICBC Knowledge Test Study Plan for Langford Learners",
    description:
      "Follow a practical four-stage plan for studying B.C. road rules, using practice questions and preparing for an ICBC knowledge test.",
    type: "article",
    image: `${siteOrigin}/Course-pictures-updated/Knowledge%20test%20prep%20course%20whatsapp%20catalogue_.webp`,
    article: {
      headline: "Knowledge Test Practice Langford: A Step-by-Step Guide for New Drivers",
      section: "Knowledge Test",
      datePublished: "2026-10-08",
      dateModified: "2026-10-08",
    },
  },
  {
    path: "/blog/knowledge-test-practice-langford-road-signs/",
    title: "ICBC Road Signs and Rules Study Guide",
    description:
      "Study B.C. road signs by purpose, meaning and driver response, then connect signs with markings, intersections and right-of-way scenarios.",
    type: "article",
    image: `${siteOrigin}/why-choose/knowledge-test-prep.webp`,
    article: {
      headline: "Knowledge Test Practice Langford: Road Signs and Rules You Need to Know",
      section: "Road Signs",
      datePublished: "2026-10-08",
      dateModified: "2026-10-08",
    },
  },
  {
    path: "/blog/knowledge-test-practice-langford-confidence/",
    title: "Build Confidence for the ICBC Knowledge Test",
    description:
      "Build knowledge-test confidence with short study sessions, a mistake log, realistic mixed practice and a calm final-day routine.",
    type: "article",
    image: `${siteOrigin}/course-pictures/knowledge-test-prep-course.jpg`,
    article: {
      headline: "Knowledge Test Practice Langford: How to Build Confidence Before Your ICBC Knowledge Test",
      section: "Knowledge Test",
      datePublished: "2026-10-08",
      dateModified: "2026-10-08",
    },
  },
  {
    path: "/blog/parents-teen-drivers-victoria-bc-guide/",
    title: "Parents of Teen Drivers in Victoria: A Practical Guide",
    description:
      "Help your teen learn to drive in Victoria with current B.C. learner rules, calmer coaching, a staged practice plan and signs that outside instruction may help.",
    type: "article",
    image: `${siteOrigin}/course-pictures/beginner-driving-course.jpg`,
    article: {
      headline: "For Parents of Teen Drivers in Victoria: A Practical Guide to Safer Practice",
      section: "Teen Driver Guide",
      datePublished: "2026-09-07",
      dateModified: "2026-09-07",
    },
  },
  {
    path: "/blog/learning-to-drive-as-an-adult-victoria/",
    title: "Adult Driving Lessons in Victoria, BC",
    description:
      "A practical guide for adult learners in Victoria, BC: choose the right licence path, prepare for a first lesson, manage nerves and plan practice without guessing.",
    type: "article",
    image: `${siteOrigin}/landing/nervous-driver-lessons-victoria.webp`,
    article: {
      headline: "Learning to Drive as an Adult in Victoria: A Practical Starting Guide",
      section: "Adult Learners",
      datePublished: "2026-09-07",
      dateModified: "2026-09-07",
    },
  },
  {
    path: "/blog/mckenzie-avenue-highway-collisions-safety-lessons/",
    title: "McKenzie Avenue Collisions: New Driver Lessons",
    description:
      "Learn what two McKenzie Avenue highway collisions can teach new drivers about following distance, merging and defensive driving in Victoria, BC.",
    type: "article",
    image: `${siteOrigin}/landing/defensive-driving.webp`,
    article: {
      headline: "Two McKenzie Avenue Highway Collisions: Essential Safety Lessons for New Drivers",
      section: "Local Road Safety",
      datePublished: "2026-09-06",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/late-night-crash-langford-night-driving-safety/",
    title: "Late-Night Crash Near Langford: Safety Tips",
    description:
      "A late-night crash near Langford highlights night-driving safety for new drivers, including visibility, glare, fatigue and defensive highway habits.",
    type: "article",
    image: `${siteOrigin}/course-pictures/winter-driving-course.jpg`,
    article: {
      headline: "A Late-Night Crash Near Langford Is a Reminder Every Driver Needs",
      section: "Night Driving",
      datePublished: "2026-09-06",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/choosing-driving-school-first-time-victoria-langford/",
    title: "Choosing a Driving School in Victoria or Langford",
    description:
      "Compare driving schools in Victoria and Langford by instructor licensing, lesson structure, vehicle safety, scheduling, reviews, pricing and road-test preparation.",
    type: "article",
    image: `${siteOrigin}/why-choose/licensed-instructors.webp`,
    article: {
      headline: "Choosing a Driving School for the First Time? Here's What Actually Matters",
      section: "Choosing a School",
      datePublished: "2026-09-06",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/six-mile-exit-pileup-lessons-student-drivers/",
    title: "Six Mile Collision: Lessons for Student Drivers",
    description:
      "A four-vehicle collision near Six Mile exit offers practical lessons for student drivers about following distance, hazard awareness and highway practice.",
    type: "article",
    image: `${siteOrigin}/course-pictures/advanced-driving-course.jpg`,
    article: {
      headline: "What a Four-Vehicle Collision Near Six Mile Exit Can Teach Student Drivers",
      section: "Highway Driving",
      datePublished: "2026-09-06",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/how-many-driving-lessons-before-victoria-driving-test/",
    title: "How Many Driving Lessons Before a Victoria Road Test?",
    description:
      "Plan driving lessons before your Victoria, BC road test. Understand ICBC’s practice guidance, lesson lengths and how to assess your readiness.",
    type: "article",
    image: `${siteOrigin}/landing/road-test-prep-victoria.webp`,
    article: {
      headline: "How Many Driving Lessons Do You Need Before a Victoria Driving Test?",
      section: "Lesson Planning",
      datePublished: "2026-09-06",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/driving-lessons-cost-victoria-bc-2026/",
    title: "Driving Lesson Costs in Victoria, BC (2026)",
    description:
      "Explore supportive driving lessons in Victoria, BC, current savings, student experiences and practical ways to get more value from every lesson in 2026.",
    type: "article",
    image: `${siteOrigin}/landing/pricing.webp`,
    article: {
      headline: "How Much Do Driving Lessons Cost in Victoria, BC in 2026?",
      section: "Lesson Costs",
      datePublished: "2026-09-05",
      dateModified: "2026-09-06",
    },
  },
  {
    path: "/blog/icbc-road-test-victoria-mckenzie-office/",
    title: "ICBC Road Test Victoria: The McKenzie Ave Office",
    description:
      "ICBC's Victoria road test office on McKenzie Ave: counted traffic, school zones, hills, cyclists and the four failure reasons.",
    type: "article",
    image: `${siteOrigin}/landing/road-test-prep-victoria.webp`,
    article: {
      headline: "ICBC's Victoria Road Test Office on McKenzie Avenue: What the Area Asks of You",
      section: "Victoria Road Test",
      datePublished: "2026-08-02",
      dateModified: "2026-08-02",
    },
  },
  {
    path: "/blog/bc-glp-changes-2026/",
    title: "B.C. GLP Changes: What Starts October 19, 2026",
    description:
      "A sourced guide to B.C.'s October 19, 2026 GLP changes: the Driving Record Assessment, age-based timelines, restricted Class 5 stage and transition rules.",
    type: "article",
    image: `${siteOrigin}/landing/bc-graduated-licensing-program.webp`,
    article: {
      headline: "B.C. GLP Changes on October 19, 2026: Second Road Test, DRA and New Timelines",
      section: "ICBC Updates",
      datePublished: "2026-07-21",
      dateModified: "2026-07-21",
    },
  },
  {
    path: "/blog/icbc-road-test-tips-victoria/",
    canonicalPath: "/road-test-prep-victoria/",
    title: "Class 7 Road Test Tips for Victoria, B.C.",
    description:
      "Apply ICBC's Class 7 road-test skills across Greater Victoria hills, one-way streets, roundabouts and cyclist traffic without relying on route claims.",
    type: "article",
    image: `${siteOrigin}/blog/icbc-road-test-tips-victoria.webp`,
    article: {
      headline: "Class 7 Road Test Tips for Victoria Driving Conditions",
      section: "Road Test Tips",
      datePublished: "2026-07-05",
      dateModified: "2026-07-21",
    },
  },
  {
    path: "/blog/pass-road-test/",
    title: "B.C. Class 7 Road Test Checklist",
    description:
      "A source-checked Class 7 checklist for eligibility, practice, booking, ID, vehicle readiness, fees, test day, results and novice restrictions.",
    type: "article",
    image: `${siteOrigin}/blog/road-test-tips.webp`,
    article: {
      headline: "B.C. Class 7 Road Test: Readiness and Test-Day Checklist",
      section: "Road Test Checklist",
      datePublished: "2026-03-01",
      dateModified: "2026-07-21",
    },
  },
  {
    path: "/blog/defensive-driving/",
    canonicalPath: "/courses/defensive-driving-course/",
    title: "Defensive Driving in B.C.: Practical Guide",
    description:
      "Use ICBC's See–Think–Do method to scan, manage space, choose a safe speed and respond calmly to common driving risks in B.C.",
    type: "article",
    image: `${siteOrigin}/blog/what-is-defensive-driving.webp`,
    article: {
      headline: "Defensive Driving in B.C.: A Practical Risk-Management Guide",
      section: "Driving Skills",
      datePublished: "2026-02-20",
      dateModified: "2026-07-21",
    },
  },
  {
    path: "/blog/newcomers-guide-bc/",
    canonicalPath: "/courses/new-to-canada/",
    title: "Moving to B.C.: Licence Deadlines & 5 Road Rules",
    description:
      "A source-checked overview of B.C.'s 90-day licence deadline, newcomer licensing paths, vehicle deadline, and five road rules for passenger drivers.",
    type: "article",
    image: `${siteOrigin}/blog/newcomers-guide-bc.webp`,
    article: {
      headline: "Moving to B.C.: Licence Deadlines and Five Road Rules to Check",
      section: "Newcomer Resources",
      datePublished: "2026-02-10",
      dateModified: "2026-07-21",
    },
  },
];

const pages = [...publicPages, ...landingPages];

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const escapeRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const setTitle = (html, title) => html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

const setMetaName = (html, name, content) => {
  const tag = `<meta name="${name}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(`<meta\\s+name=["']${escapeRegExp(name)}["'][^>]*>`, "i");

  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }

  return html.replace("</head>", `    ${tag}\n  </head>`);
};

const setMetaProperty = (html, property, content) => {
  const tag = `<meta property="${property}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(`<meta\\s+property=["']${escapeRegExp(property)}["'][^>]*>`, "i");

  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }

  return html.replace("</head>", `    ${tag}\n  </head>`);
};

const setCanonical = (html, href) => {
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  const pattern = /<link\s+rel=["']canonical["'][^>]*>/i;

  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }

  return html.replace("</head>", `    ${tag}\n  </head>`);
};

const setHreflang = (html, hreflang, href) => {
  const tag = `<link rel="alternate" hreflang="${escapeHtml(hreflang)}" href="${escapeHtml(href)}" />`;
  const pattern = new RegExp(
    `<link\\s+rel=["']alternate["'][^>]*hreflang=["']${escapeRegExp(hreflang)}["'][^>]*>`,
    "i",
  );

  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }

  return html.replace("</head>", `    ${tag}\n  </head>`);
};

const setHreflangLinks = (html, href, alternates) => {
  const clean = html.replace(/<link\b(?=[^>]*\brel=["']alternate["'])(?=[^>]*\bhreflang=)[^>]*>/gi, "");
  return (alternates ?? [{ lang: "en-ca", path: href }, { lang: "x-default", path: href }])
    .reduce((current, alternate) => setHreflang(current, alternate.lang, absoluteUrl(alternate.path)), clean);
};

const removeJsonLd = (html, id) =>
  html.replace(new RegExp(`\\s*<script\\s+id=["']${escapeRegExp(id)}["']\\s+type=["']application/ld\\+json["']>[\\s\\S]*?<\\/script>`, "i"), "");

const buildFaqSchema = (faqs) => {
  if (!faqs?.length) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
};

/* Mirrors buildArticleJsonLd in src/components/SeoManager.tsx. Keep the two in
   sync: this one serves crawlers that never execute the React bundle. */
const buildArticleSchema = (page, canonical, image, content) => {
  if (!page.article) {
    return null;
  }

  const { buildAuthorReference } = content.authorSchema;

  return {
    "@context": "https://schema.org",
    "@type": page.article.articleType ?? "BlogPosting",
    "@id": `${canonical}#article`,
    url: canonical,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    headline: page.article.headline,
    description: page.description,
    image,
    datePublished: page.article.datePublished,
    dateModified: page.article.dateModified,
    articleSection: page.article.section,
    inLanguage: "en-CA",
    /* Named person when src/data/authors.ts publishes one for this post,
       otherwise the organization stays the accountable author. */
    author: page.article.author
      ? buildAuthorReference(siteOrigin, page.article.author)
      : page.article.authorName && page.article.authorName !== siteName
        ? { "@type": "Person", name: page.article.authorName }
      : {
          "@type": "Organization",
          name: siteName,
          url: `${siteOrigin}/about/`,
        },
    ...(page.article.reviewedBy
      ? { reviewedBy: buildAuthorReference(siteOrigin, page.article.reviewedBy) }
      : page.article.reviewerName
        ? { reviewedBy: { "@type": "Person", name: page.article.reviewerName } }
      : {}),
    publisher: { "@id": `${siteOrigin}/#organization` },
  };
};

/* Mirrors buildBreadcrumbJsonLd in src/components/SeoManager.tsx. */
const buildBreadcrumbSchema = (breadcrumbs) => {
  if (!breadcrumbs?.length) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${siteOrigin}${crumb.path}`,
    })),
  };
};

/* Mirrors buildPricingServiceJsonLd in src/components/SeoManager.tsx so the
   crawlable HTML and hydrated page expose the same qualified prices. */
const buildPricingServiceSchema = (offer, canonical) => {
  if (!offer) return null;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonical}#driving-lessons`,
    name: "Driving lessons at Shanaya's Driving School",
    description:
      `A standard ${offer.lessonDurationMinutes}-minute lesson is $${offer.standardHourlyRate.toFixed(2)} ${offer.currency} plus GST. ` +
      `When the ${offer.discountPercent}% promotion is active and applies to an eligible booking, the rate is $${offer.promotionalHourlyRate.toFixed(2)} ${offer.currency} plus GST.`,
    url: canonical,
    serviceType: "Driving instruction",
    provider: { "@id": `${siteOrigin}/#organization` },
    areaServed: ["Victoria, BC", "Langford, BC", "Colwood, BC", "Sidney, BC"],
    termsOfService: absoluteUrl(offer.policyHref),
    offers: {
      "@type": "AggregateOffer",
      url: canonical,
      priceCurrency: offer.currency,
      lowPrice: offer.promotionalHourlyRate.toFixed(2),
      highPrice: offer.standardHourlyRate.toFixed(2),
      offerCount: 2,
      description: `${offer.eligibilityNote} ${offer.taxTreatment}`,
    },
  };
};

const insertJsonLd = (html, id, data) => {
  if (!data) {
    return removeJsonLd(html, id);
  }

  const script = `    <script id="${id}" type="application/ld+json">${JSON.stringify(data)}</script>`;
  return removeJsonLd(html, id).replace("</head>", () => `${script}\n  </head>`);
};

const setFallbackContent = (html, page) => {
  const heading = page.title.split(" | ")[0];

  return html
    .replace(/<h1>[\s\S]*?<\/h1>/i, `<h1>${escapeHtml(heading)}</h1>`)
    .replace(
      /<p>\s*Shanaya's Driving School provides[\s\S]*?<\/p>/i,
      () => `<p>${escapeHtml(page.description)}</p>`,
    );
};

const fallbackPattern = /(<main id="seo-fallback">)([\s\S]*?)(<\/main>)/i;

const blogNavPattern = /<nav aria-label="Driving tips and guides">[\s\S]*?<\/nav>/i;

/* index.html hardcodes the blog links in the #seo-fallback nav, so a new post
   silently never appears there. Rebuild that nav from blogPosts instead: this
   nav ships on every page and is the main internal link source for crawlers
   that don't run JS. */
const setBlogNav = (html, blogContent) => {
  if (!blogNavPattern.test(html)) {
    throw new Error('Could not find the "Driving tips and guides" nav in index.html');
  }

  const links = [
    `<a href="${siteOrigin}/blog/">Driving tips and road test resources</a>`,
    ...[...blogContent.entries()]
      .sort((a, b) => (a[1].datePublished < b[1].datePublished ? 1 : -1))
      .map(
        ([slug, post]) =>
          `<a href="${siteOrigin}/blog/${slug}/">${escapeHtml(post.title)}</a>`,
      ),
  ];

  return html.replace(
    blogNavPattern,
    () =>
      `<nav aria-label="Driving tips and guides">\n          ${links.join("\n          ")}\n        </nav>`,
  );
};

const importantNavPattern = /<nav aria-label="Important pages">[\s\S]*?<\/nav>/i;

/* index.html hardcodes seven links here, so 29 of the 51 sitemap URLs — every
   course and package detail page, /courses/, /packages/, /apply/, the location
   landing pages, /payment-plan-options/, /extras/car-rental/ — had no internal
   link at all in the pre-rendered HTML and site audits flagged them as orphans.
   React's footer links most of them, but that markup only exists once JS runs.
   Build these navs from `pages` instead: every pre-rendered route then gets an
   internal link from every other route, and a new route cannot ship orphaned. */
const navGroups = [
  {
    label: "Important pages",
    paths: [
      "/",
      "/driving-lessons/",
      "/road-test-prep/",
      "/courses/",
      "/packages/",
      "/pricing/",
      "/apply/",
      "/about/",
      "/contact/",
      "/faq/",
    ],
  },
  { label: "Driving courses", match: (path) => path.startsWith("/courses/") },
  {
    label: "Lesson packages, extras and payment plans",
    match: (path) =>
      path.startsWith("/packages/") || path.startsWith("/extras/") || path === "/payment-plan-options/",
  },
  { label: "Content authors", match: (path) => path.startsWith("/authors/") },
  {
    label: "Guides and resources",
    paths: [
      "/knowledge-test-practice/",
      "/knowledge-test-guide/",
      "/bc-graduated-licensing-program/",
      "/icbc-approved-driving-school/",
    ],
  },
  /* Catch-all last: an unclassified route still gets linked rather than
     silently becoming an orphan again. */
  { label: "Service areas and specialist lessons", match: () => true },
];

/* Blog routes are linked by the "Driving tips and guides" nav instead. */
const navPages = () => pages.filter((page) => !page.path.startsWith("/blog") && !page.path.startsWith("/lp/"));

const navLabelFor = (page, content, currentPage) => {
  if (currentPage.path === "/driving-lessons/") {
    if (page.path === "/courses/beginner-driving-course/") return "Foundation Driving Course";
    if (page.path === "/beginner-driving-lessons-victoria/") {
      return "First-Time Driver Lessons in Victoria, BC";
    }
  }

  return (
    content.products.get(page.path)?.h1 ??
    content.landingPages.get(page.path)?.h1 ??
    page.title.split(" | ")[0]
  );
};

/* This script reads and rewrites public_html/index.html, so running it twice
   without a `vite build` in between feeds its own output back in as the
   template. Drop any nav block a previous run emitted before writing the new
   set, or the second run stacks a duplicate copy of every group. */
const stripGeneratedNavs = (html) =>
  navGroups.reduce(
    (acc, group) =>
      acc.replace(
        new RegExp(`\\s*<nav aria-label="${escapeRegExp(escapeHtml(group.label))}">[\\s\\S]*?</nav>`, "gi"),
        "",
      ),
    html,
  );

const siteNavToken = "<!--site-nav-->";

const setSiteNav = (html, currentPage, content) => {
  if (!importantNavPattern.test(html)) {
    throw new Error('Could not find the "Important pages" nav in index.html');
  }

  const linkable = navPages();
  const remaining = new Map(linkable.map((page) => [page.path, page]));
  const rendered = [];

  for (const group of navGroups) {
    for (const path of group.paths ?? []) {
      if (!remaining.has(path)) {
        throw new Error(`navGroups lists "${path}", which is not a generated route.`);
      }
    }

    const members = group.paths
      ? group.paths.map((path) => remaining.get(path))
      : [...remaining.values()].filter((page) => group.match(page.path));

    const links = members
      .map((page) => {
        remaining.delete(page.path);
        return page.path === currentPage.path
          ? null
          : `<a href="${siteOrigin}${page.path}">${escapeHtml(navLabelFor(page, content, currentPage))}</a>`;
      })
      .filter(Boolean);

    if (links.length) {
      rendered.push(
        `<nav aria-label="${escapeHtml(group.label)}">\n          ${links.join("\n          ")}\n        </nav>`,
      );
    }
  }

  if (remaining.size) {
    throw new Error(`No nav group claimed: ${[...remaining.keys()].join(", ")}`);
  }

  return stripGeneratedNavs(html.replace(importantNavPattern, siteNavToken)).replace(
    siteNavToken,
    () => rendered.join("\n        "),
  );
};

const para = (text) => `<p>${escapeHtml(text)}</p>`;
const list = (items) =>
  items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "";

/* "Written by X, role · Reviewed by Y, role", followed by links to their profile
   pages so a crawler that never runs the React bundle can still reach the Person
   entity behind the byline. Shared by the blog posts and the knowledge-test
   guide, which credit authors the same way. */
const buildBylineParts = (page, { fallback, extra = [] } = {}) => {
  const { author, reviewedBy, authorName, reviewerName } = page.article ?? {};

  const credits = [
    author ? `Written by ${author.name}, ${author.jobTitle}` : authorName ? `Written by ${authorName}` : fallback,
    reviewedBy ? `Reviewed by ${reviewedBy.name}, ${reviewedBy.jobTitle}` : reviewerName ? `Reviewed by ${reviewerName}` : null,
    ...extra,
  ].filter(Boolean);

  const links = [author, reviewedBy]
    .filter(Boolean)
    .filter((person, index, all) => all.findIndex((other) => other.id === person.id) === index)
    .map((person) => `<a href="${siteOrigin}/authors/${person.id}/">About ${escapeHtml(person.name)}</a>`);

  return [
    credits.length ? para(credits.join(" · ")) : null,
    links.length ? `<p>${links.join(" · ")}</p>` : null,
  ].filter(Boolean);
};

/* Replaces the generic #seo-fallback boilerplate with real page content built
   from the same data src/ renders. Keeps the site-wide <nav> blocks, which are
   the only internal links a non-JS crawler ever sees. This changes nothing a
   visitor sees: the fallback is display:none and React replaces #root on mount. */
const replaceFallback = (html, page, buildBody) => {
  const match = html.match(fallbackPattern);

  if (!match) {
    throw new Error(`Could not find #seo-fallback block while rendering ${page.path}`);
  }

  const navs = match[2].match(/<nav[\s\S]*<\/nav>/i)?.[0] ?? "";

  return html.replace(
    fallbackPattern,
    () => `${match[1]}\n        ${buildBody()}\n        ${renderBranchFooter(content.branchData)}\n        ${navs}\n      ${match[3]}`,
  );
};

const buildLandingBody = (landing) => {
  const parts = [`<h1>${escapeHtml(landing.h1)}</h1>`, para(landing.heroDescription)];

  if (landing.introTitle) parts.push(`<h2>${escapeHtml(landing.introTitle)}</h2>`);

  landing.intro.forEach((text) => parts.push(para(text)));

  if (landing.pricingOffer) {
    const offer = landing.pricingOffer;
    parts.push(
      `<aside aria-label="Current promotional lesson pricing"><h2>Special promotional pricing</h2>` +
        `<p>Our standard ${offer.lessonDurationMinutes}-minute lesson is <strong>$${offer.standardHourlyRate.toFixed(2)} ${escapeHtml(offer.currency)} plus GST</strong>. ` +
        `When the ${offer.discountPercent}% promotion is active and applies to your booking, the rate is ` +
        `<strong>$${offer.promotionalHourlyRate.toFixed(2)} per hour plus GST</strong>.</p>` +
        `<p>${escapeHtml(offer.eligibilityNote)} ${escapeHtml(offer.pickupNote)} ` +
        `<a href="${escapeHtml(absoluteUrl(offer.policyHref))}">Read the Promotions &amp; Discounts Policy.</a></p></aside>`,
    );
  }

  landing.sections.forEach((section) => {
    parts.push(`<section><h2>${escapeHtml(section.title)}</h2>`);
    parts.push(para(section.body));
    if (section.source) {
      parts.push(`<p><a href="${escapeHtml(section.source.href)}">${escapeHtml(section.source.label)}</a></p>`);
    }
    parts.push(list(section.bullets ?? []));
    parts.push(`</section>`);
  });

  if (landing.serviceAreas.length) {
    parts.push(`<section><h2>${escapeHtml(landing.serviceAreaTitle ?? "Service areas")}</h2>`);
    parts.push(list(landing.serviceAreas));
    if (landing.serviceAreaNote) parts.push(para(landing.serviceAreaNote));
    parts.push(`</section>`);
  }

  if (landing.benefits.length) {
    parts.push(`<section><h2>${escapeHtml(landing.benefitsTitle)}</h2>`);
    landing.benefits.forEach((item) => parts.push(`<h3>${escapeHtml(item.title)}</h3>`, para(item.body)));
    parts.push(`</section>`);
  }
  if (landing.lessonSteps.length) {
    parts.push(`<section><h2>${escapeHtml(landing.lessonStepsTitle)}</h2><ol>`);
    landing.lessonSteps.forEach((item) => parts.push(`<li><h3>${escapeHtml(item.title)}</h3>${para(item.body)}</li>`));
    parts.push(`</ol></section>`);
  }
  if (landing.booking) {
    parts.push(`<section><h2>${escapeHtml(landing.booking.title)}</h2>`, para(landing.booking.body));
    parts.push(`<h3>Details to discuss before booking</h3>`, list(landing.booking.checklist));
    parts.push(`<p><a href="${escapeHtml(landing.booking.ctaHref ?? `${siteOrigin}/apply/`)}">${escapeHtml(landing.booking.ctaLabel ?? "Enquire about a lesson")}</a> · <a href="${siteOrigin}/payment-plan-options/">View payment plans</a> · <a href="${siteOrigin}/policies/">Read our policies</a> · <a href="${siteOrigin}/contact/">Contact us</a></p>`);
    if (landing.bookingSource) {
      parts.push(`<p>Before choosing lessons, see <a href="${escapeHtml(landing.bookingSource.href)}">${escapeHtml(landing.bookingSource.label)}</a>.</p>`);
    }
    parts.push(`</section>`);
  }

  if (landing.testimonial) {
    const { quote, name, location } = landing.testimonial;
    parts.push(
      `<blockquote><p>${escapeHtml(quote)}</p><cite>${escapeHtml(`${name}, ${location}`)}</cite></blockquote>`,
    );
  }

  if (landing.faqs.length) {
    parts.push(`<section><h2>Frequently asked questions</h2>`);
    landing.faqs.forEach((faq) => {
      parts.push(`<h3>${escapeHtml(faq.question)}</h3>`);
      parts.push(para(faq.answer));
    });
    parts.push(`</section>`);
  }

  if (landing.lastReviewed || landing.officialSources.length) {
    parts.push(`<section><h2>Official sources and review note</h2>`);
    parts.push(
      para(
        "Prepared by Shanaya's Driving School, an independent driving school. Confirm current licensing requirements with ICBC.",
      ),
    );
    if (landing.editorialNote) {
      parts.push(para(landing.editorialNote));
    }
    if (landing.lastReviewed) {
      parts.push(para(`Information checked: ${landing.lastReviewed}`));
    }
    if (landing.officialSources.length) {
      parts.push(`<ul>`);
      landing.officialSources.forEach((source) => {
        parts.push(
          `<li><a href="${escapeHtml(source.href)}">${escapeHtml(source.label)}</a></li>`,
        );
      });
      parts.push(`</ul>`);
    }
    parts.push(`</section>`);
  }

  if (landing.relatedLinks.length) {
    parts.push(`<section><h2>${escapeHtml(landing.relatedLinksTitle ?? "Related pages")}</h2><ul>`);
    landing.relatedLinks.forEach((link) => {
      const href = `${siteOrigin}${link.href.replace(/\/?$/, "/")}`;
      const description = link.description ? `: ${link.description}` : "";
      parts.push(
        `<li><a href="${escapeHtml(href)}">${escapeHtml(link.label)}</a>${escapeHtml(description)}</li>`,
      );
    });
    parts.push(`</ul></section>`);
  }

  return parts.filter(Boolean).join("\n        ");
};

/* Policy pages are bespoke React routes driven entirely by src/data/policies.ts,
   so their crawler HTML is built from that same data — intro, highlights and each
   section's paragraphs and bullets. */
const buildPolicyBody = (policy) => {
  const parts = [
    `<h1>${escapeHtml(policy.label)}</h1>`,
    para(policy.cardDescription),
    para(policy.status === "proposed" ? "Proposed policy" : "Published policy"),
    policy.effectiveDate ? para(`Effective: ${policy.effectiveDate}`) : null,
    para(policy.intro),
    list(policy.highlights ?? []),
  ];

  (policy.sections ?? []).forEach((section) => {
    parts.push(`<section><h2>${escapeHtml(section.title)}</h2>`);
    (section.paragraphs ?? []).forEach((text) => parts.push(para(text)));
    if (section.locationContacts) parts.push(content.branchData.branchLocations.map(branch => renderLocationContact(branch, content.branchData)).join(""));
    parts.push(list(section.bullets ?? []));
    if (section.note) {
      parts.push(para(section.note));
    }
    if (section.links?.length) {
      parts.push(`<ul>${section.links.map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`).join("")}</ul>`);
    }
    parts.push(`</section>`);
  });

  return parts.filter(Boolean).join("\n        ");
};

/* The /policies index lists every policy, which is the only place a crawler can
   discover the individual pages. */
const buildPolicyIndexBody = (page, policies) => {
  const parts = [`<h1>${escapeHtml(page.title.split(" | ")[0])}</h1>`, para(page.description), `<ul>`];

  policies.forEach((policy) => {
    const href = `${siteOrigin}${policy.href.replace(/\/?$/, "/")}`;
    parts.push(
      `<li><a href="${escapeHtml(href)}">${escapeHtml(policy.label)}</a>${escapeHtml(`: ${policy.cardDescription}`)}</li>`,
    );
  });

  parts.push(`</ul>`);

  return parts.join("\n        ");
};

/* FAQ answers store their citations inline as [label](href). React turns those
   into Link/anchor elements; here they become the real <a href> a non-JS crawler
   follows, which is the whole point of moving the old source list into the
   answers. Internal targets get the absolute, trailing-slash form the rest of
   this file uses; #anchors stay as-is and resolve within the page. */
const renderFaqAnswerHtml = (answer, parseAnswer) =>
  parseAnswer(answer)
    .map((segment) => {
      if (segment.type === "text") {
        return escapeHtml(segment.value);
      }

      const href =
        segment.kind === "internal"
          ? `${siteOrigin}${segment.href.replace(/\/?$/, "/")}`
          : segment.href;

      return `<a href="${escapeHtml(href)}">${escapeHtml(segment.label)}</a>`;
    })
    .join("");

/* The FAQ hub is a bespoke React page (search + category filtering), so its
   crawler HTML is built here from the same src/data/siteFaqs.ts the page renders
   — grouped under the same headings, with every question anchored so /faq#id
   works for a crawler and a human alike. */
const buildFaqBody = (faq) => {
  const parts = [`<h1>${escapeHtml(faq.seo.h1)}</h1>`, para(faq.seo.heroDescription)];

  faq.seo.intro.forEach((text) => parts.push(para(text)));

  faq.categories.forEach((category) => {
    const items = faq.faqs.filter((item) => item.category === category.id);

    if (!items.length) {
      return;
    }

    parts.push(`<section><h2>${escapeHtml(category.label)}</h2>`);
    parts.push(para(category.description));

    items.forEach((item) => {
      parts.push(`<h3 id="${escapeHtml(item.id)}">${escapeHtml(item.question)}</h3>`);
      parts.push(`<p>${renderFaqAnswerHtml(item.answer, faq.parseAnswer)}</p>`);
    });

    parts.push(`</section>`);
  });

  if (faq.relatedLinks.length) {
    parts.push(`<section><h2>Read the full process</h2><ul>`);
    faq.relatedLinks.forEach((link) => {
      const href = `${siteOrigin}${link.href.replace(/\/?$/, "/")}`;
      parts.push(
        `<li><a href="${escapeHtml(href)}">${escapeHtml(link.label)}</a>${escapeHtml(`: ${link.description}`)}</li>`,
      );
    });
    parts.push(`</ul></section>`);
  }

  parts.push(
    para(
      `Prepared by Shanaya's Driving School, an independent driving school licensed under the Motor Vehicle Act. ICBC rules and fees were checked against the linked official pages on ${faq.lastReviewed}; school prices, service areas and vehicle options were checked against this site's current catalogue.`,
    ),
  );

  return parts.filter(Boolean).join("\n        ");
};

/* The /blog/ index is a bespoke React page with no backing data object, so its
   fallback would otherwise carry no links to any article at all. */
const buildBlogIndexBody = (page, blogContent) => {
  const posts = [...blogContent.entries()].sort((a, b) =>
    a[1].datePublished < b[1].datePublished ? 1 : -1,
  );

  const parts = [
    `<h1>${escapeHtml(page.title.split(" | ")[0])}</h1>`,
    para(page.description),
    `<ul>`,
  ];

  posts.forEach(([slug, post]) => {
    /* Mirrors PostMeta in src/pages/Blog.tsx, which credits the named author and
       falls back to the organization when a post has none. */
    const namedAuthor = content.resolveAuthor(post.authorId);
    const byline = namedAuthor ? namedAuthor.name : post.author;
    const dateLabel = post.datePublished === post.dateModified ? "Published" : "Updated";

    parts.push(
      `<li><article><h2><a href="${siteOrigin}/blog/${slug}/">${escapeHtml(post.title)}</a></h2>` +
        `${para(post.description)}` +
        `${para(`${byline} · ${post.category} · ${dateLabel} ${post.date} · ${post.readTime}`)}</article></li>`,
    );
  });

  parts.push(`</ul>`);

  return parts.join("\n        ");
};

/* /knowledge-test-guide is a bespoke React resource rather than a data-backed
   landing page. Keep a substantive, source-linked fallback for crawlers and
   no-JavaScript visitors instead of the generic title/description fallback. */
const buildKnowledgeTestGuideBody = (page) => {
  const sources = [
    ["ICBC online knowledge test", "https://www.icbc.com/driver-licensing/new-drivers/online-knowledge-test"],
    ["ICBC Get your L", "https://www.icbc.com/driver-licensing/new-drivers/Get-your-L"],
    ["ICBC Learn to Drive Smart", "https://www.icbc.com/driver-licensing/driving-guides/Learn-to-Drive-Smart"],
    ["ICBC official practice knowledge test", "https://www.icbc.com/driver-licensing/new-drivers/practice-knowledge-test"],
    ["ICBC accepted identification", "https://www.icbc.com/driver-licensing/visit-dl-office/Accepted-ID"],
    ["ICBC knowledge-test appointments", "https://www.icbc.com/driver-licensing/visit-dl-office/Book-a-knowledge-test-and-other-services"],
    ["ICBC driver licensing fees", "https://www.icbc.com/driver-licensing/visit-dl-office/Fees"],
    ["B.C. government October 2026 GLP announcement", "https://news.gov.bc.ca/releases/2026PSSG0061-000847"],
  ];

  return [
    `<article>`,
    `<h1>B.C. Class 7 Knowledge Test: Online and In-Person Guide</h1>`,
    para(page.description),
    /* Same byline the React page shows, so the crawler HTML credits the same
       people and links their profiles. */
    ...buildBylineParts(page),
    para("Prepared and maintained by Shanaya's Driving School, an independent driving school. This is not an ICBC publication. Information checked against the linked official sources on July 21, 2026."),
    `<section><h2>Current Class 7 test facts</h2>`,
    list([
      "You must be at least 16 and a B.C. resident to apply.",
      "The passenger-vehicle test has 50 multiple-choice questions; 40 correct answers (80%) are required to pass.",
      "The maximum time is 45 minutes and each attempt costs $15.",
      "Online and in-person tests are available in 12 languages.",
    ]),
    para("As of July 21, 2026, applicants under 19 need parent or legal guardian consent. The B.C. government says the threshold will change to under 18 on October 19, 2026; confirm ICBC's current instructions when applying."),
    `</section>`,
    `<section><h2>Study with official materials</h2>`,
    para("Read ICBC's Learn to Drive Smart guide first, then use ICBC's official practice knowledge test. Private practice questions should only supplement these sources."),
    `</section>`,
    `<section><h2>Learn through practice</h2>`,
    para("Use multiple-choice practice after reading the official guide. Review every incorrect answer against Learn to Drive Smart, and practise reading accurately without rushing. The official Class 7 test allows up to 45 minutes for 50 questions."),
    `<p><a href="${siteOrigin}/knowledge-test-practice/">Open this site's independent Class 7 practice tool</a>. It supplements, but does not replace, ICBC's official materials.</p>`,
    `</section>`,
    `<section><h2>ICBC knowledge test preparation strategies</h2>`,
    list([
      "Start with ICBC's Learn to Drive Smart guide before using practice questions.",
      "Learn road-sign families by shape and colour.",
      "Return to the official guide for every missed or uncertain rule.",
      "Choose one of ICBC's available test languages that you understand well.",
      "Repeat ICBC's official practice test and revisit weak topics before another attempt.",
    ]),
    `</section>`,
    `<section><h2>Online workflow</h2>`,
    list([
      "Register with an email address, accepted primary ID and a Visa, Mastercard or American Express card for the $15 fee.",
      "Use a desktop or laptop with a keyboard, pointing device, webcam and stable connection while physically in Canada or the United States.",
      "Start within 72 hours and complete the 45-minute test in one session without talking, study materials or another electronic device.",
      "After a failure or disqualification, ICBC permits another online attempt after 24 hours with a new registration and fee. Three online disqualifications prevent online testing for six months; in-person testing remains available.",
    ]),
    `</section>`,
    `<section><h2>In-person workflow</h2>`,
    para("Use ICBC's office finder and appointment instructions. Bring one accepted primary and one secondary ID, applicable consent, payment for the $15 test and $10 Class 7 photo learner-licence fees, and corrective lenses if required for vision screening."),
    `</section>`,
    `<section><h2>An online pass is not a licence</h2>`,
    para("You cannot drive until ICBC issues your learner's licence. After an online pass, visit a driver licensing office with the same primary ID used online plus secondary ID, the pass-confirmation email, applicable consent, corrective lenses and the licence fee. Complete the vision, identity, photo and issuance steps. The online result is valid for one year."),
    `</section>`,
    `<section><h2>Official sources</h2><ul>`,
    ...sources.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`),
    `</ul></section>`,
    para("For corrections, email book@drivingschoolbc.ca."),
    `</article>`,
  ].join("\n        ");
};

/* /knowledge-test-practice is interactive in React, but its explanatory copy
   and FAQs still need a complete no-JavaScript representation. The shared data
   module keeps the visible page, metadata, FAQ schema and crawler HTML aligned. */
const buildKnowledgeTestPracticeBody = (practice) => [
  `<h1>${escapeHtml(practice.h1)}</h1>`,
  para(practice.hero),
  `<section><h2>Independent practice tool</h2>`,
  para(
    "This question bank is not supplied, reviewed, approved or endorsed by ICBC. Each session uses all 79 questions in the current bank and does not reproduce the official test format or predict an official result.",
  ),
  `<p>Study the <a href="https://www.icbc.com/driver-licensing/driving-guides/Learn-to-Drive-Smart">current Learn to Drive Smart guide</a> and use <a href="https://www.icbc.com/driver-licensing/new-drivers/practice-knowledge-test">ICBC's official practice test</a>.</p>`,
  `</section>`,
  `<section><h2>Why Practice With Us</h2>`,
  ...practice.reasons.flatMap((reason) => [
    `<h3>${escapeHtml(reason.title)}</h3>`,
    para(reason.description),
  ]),
  `<p>If you are preparing for a Class 7 knowledge test in Victoria or Langford, start with our <a href="${siteOrigin}/knowledge-test-guide/">Knowledge Test Guide</a>, explore the <a href="${siteOrigin}/courses/knowledge-test-prep-course/">Knowledge Test Prep Course</a> if you want structured support, and use practice questions to check your progress.</p>`,
  `</section>`,
  `<section><h2>Frequently Asked Questions</h2>`,
  ...practice.faqs.flatMap((faq) => [
    `<h3>${escapeHtml(faq.question)}</h3>`,
    para(faq.answer),
  ]),
  `</section>`,
  `<section><h2>Understand the Rule Behind Each Answer</h2>`,
  ...practice.closing.map((text) => para(text)),
  `<p><a href="${siteOrigin}/courses/knowledge-test-prep-course/">View the Knowledge Test Prep Course</a> or <a href="${siteOrigin}/contact/">contact our team</a>.</p>`,
  `</section>`,
]
  .filter(Boolean)
  .join("\n        ");

/* The newcomer guide is also a bespoke React resource. This fallback keeps its
   actual decision path and source links available without JavaScript. */
const buildNewcomersGuideBody = (page) => {
  const sources = [
    ["ICBC: moving from within Canada", "https://www.icbc.com/driver-licensing/moving-bc/Moving-from-within-canada"],
    ["ICBC: moving from outside Canada", "https://www.icbc.com/driver-licensing/moving-bc/moving-from-another-country"],
    ["ICBC: proving driving experience", "https://www.icbc.com/driver-licensing/moving-bc/Proving-your-driving-experience"],
    ["ICBC: accepted identification", "https://www.icbc.com/driver-licensing/visit-dl-office/Accepted-ID"],
    ["ICBC: moving to B.C. with a vehicle", "https://www.icbc.com/insurance/moving-travelling/moving-BC"],
    ["ICBC: driver licensing fees", "https://www.icbc.com/driver-licensing/visit-dl-office/Fees"],
    ["ICBC: October 2026 GLP changes", "https://www.icbc.com/driver-licensing/new-drivers/graduated-licensing-program-changes"],
    ["ICBC: licensed driving-school directory", "https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school"],
    ["ICBC: approved GLP schools", "https://www.icbc.com/driver-licensing/driver-training/Choosing-your-driving-school/glp-schools"],
  ];

  return [
    `<article>`,
    `<h1>Moving to B.C.: Exchange or Get a B.C. Driver's Licence</h1>`,
    para(page.description),
    para("Prepared and maintained by Shanaya's Driving School, an independent driving school. ICBC decides each applicant's exchange, testing and licence eligibility. Information checked July 21, 2026."),
    `<section><h2>Choose the path that matches your current licence</h2>`,
    list([
      "Valid licence from another Canadian province or territory: apply to exchange it and bring the records ICBC requests.",
      "Valid licence from an exchange jurisdiction: some eligible passenger licences can be exchanged without knowledge and road tests.",
      "Valid licence from a non-exchange jurisdiction: ICBC generally requires a vision screening, knowledge test and road test.",
      "Never licensed: begin the Class 7 learner process.",
    ]),
    para("ICBC considers the licence's validity and class, the issuing jurisdiction and the full-privilege driving experience you can prove. Do not rely on a static country list."),
    `</section>`,
    `<section><h2>The general 90-day deadline and exceptions</h2>`,
    para("After moving to B.C., you generally have 90 days to exchange a valid out-of-province licence. The home-jurisdiction licence must remain valid."),
    list([
      "A tourist visiting for up to six months.",
      "An eligible full-time student enrolled at a designated B.C. institution.",
      "A person ordinarily resident outside B.C.",
      "A Seasonal Agricultural Worker Program permit holder, for up to 12 months on a valid home licence.",
    ]),
    para("Confirm an exception with ICBC rather than inferring it from a general study or work permit."),
    `</section>`,
    `<section><h2>Documents and driving experience</h2>`,
    list([
      "One accepted primary and one accepted secondary ID.",
      "The current valid driver's licence, which must be surrendered when a B.C. licence is issued.",
      "Original proof of full-privilege driving experience.",
      "An ICBC-approved translation with the source document when ICBC requires one.",
    ]),
    para("At least two years of provable full-privilege, non-learner experience is required for a GLP exemption. ICBC determines the credit and licence stage. A personal vehicle brought to B.C. generally must be registered, licensed and insured here within 30 days."),
    `</section>`,
    `<section><h2>Current first-time Class 7 fees</h2>`,
    list([
      "$15 for each Class 7 knowledge-test attempt.",
      "$10 for the Class 7 photo learner licence after qualification.",
      "$35 for each Class 7 road-test attempt.",
      "$75 for the first five-year novice licence when issued.",
    ]),
    para("Fees were checked July 21, 2026 and can change. Passing the online knowledge test is not a licence; ICBC must complete the identity, vision and issuance steps before the applicant may drive."),
    `</section>`,
    `<section><h2>October 19, 2026 GLP transition</h2>`,
    para("The first Class 7 road test remains. For eligible novice drivers, a Driving Record Assessment replaces the second road test. The resulting Class 5 carries restriction 55 for 12 months. Age-based minimum periods, record criteria and transition rules apply, so confirm the individual path with ICBC."),
    `</section>`,
    `<section><h2>Licensed school and approved GLP course are different</h2>`,
    para("ICBC's general directory lists Shanaya's for Class 5 and 7 driver training. That confirms ordinary school licensing; it is not an endorsement. As checked July 21, 2026, Shanaya's was not listed in ICBC's separate approved-GLP-school directory. Ordinary lessons do not create the approved-course time reduction."),
    `</section>`,
    `<section><h2>Official sources</h2><ul>`,
    ...sources.map(([label, href]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`),
    `</ul></section>`,
    para("For corrections, email book@drivingschoolbc.ca."),
    `</article>`,
  ].join("\n        ");
};

const buildProductBody = (product) => {
  const parts = [`<h1>${escapeHtml(product.h1)}</h1>`, para(product.description)];

  if (product.meta?.length) {
    parts.push(list(product.meta));
  }
  if (product.detail) {
    parts.push(para(product.detail));
  }
  (product.paragraphs ?? []).forEach((text) => parts.push(para(text)));

  if (product.bullets?.length) {
    parts.push(`<section><h2>${escapeHtml(product.bulletsTitle)}</h2>`);
    parts.push(list(product.bullets));
    parts.push(`</section>`);
  }

  (product.outlineSections ?? []).forEach((section) => {
    parts.push(`<section><h2>${escapeHtml(section.title)}</h2>`);
    parts.push(list(section.objectives ?? []));
    parts.push(`</section>`);
  });

  return parts.filter(Boolean).join("\n        ");
};

/* Author profile pages exist so a Person entity in Article.author resolves to a
   page a reader (and a quality rater) can check. The fallback mirrors what
   src/pages/AuthorProfile.tsx renders, from the same author entry. */
const buildAuthorBody = (author, content) => {
  const written = content.articlesWrittenBy(author.id);
  const reviewed = content.articlesReviewedBy(author.id);

  const parts = [
    `<h1>${escapeHtml(author.name)}</h1>`,
    para(author.jobTitle),
    para(author.summary),
  ];

  if (author.instructingSince) {
    parts.push(para(`Instructing since ${author.instructingSince}`));
  }

  author.bio.forEach((paragraph) => parts.push(para(paragraph)));

  if (author.credentials?.length) {
    parts.push(`<section><h2>Credentials</h2>`);
    parts.push(
      list(
        author.credentials.map((credential) =>
          credential.issuedBy ? `${credential.name} — ${credential.issuedBy}` : credential.name,
        ),
      ),
    );
    parts.push(`</section>`);
  }

  if (author.specialties?.length) {
    parts.push(`<section><h2>Teaching focus</h2>`);
    parts.push(list(author.specialties));
    parts.push(`</section>`);
  }

  if (author.languages?.length) {
    parts.push(para(`Lessons available in ${author.languages.join(", ")}.`));
  }

  [
    [`Articles by ${author.name}`, written],
    [`Articles reviewed by ${author.name}`, reviewed],
  ].forEach(([heading, articles]) => {
    if (!articles.length) {
      return;
    }

    parts.push(`<section><h2>${escapeHtml(heading)}</h2><ul>`);
    articles.forEach((article) =>
      parts.push(
        `<li><a href="${siteOrigin}${article.path}/">${escapeHtml(article.title)}</a></li>`,
      ),
    );
    parts.push(`</ul></section>`);
  });

  if (author.sameAs?.length) {
    parts.push(`<section><h2>Elsewhere</h2><ul>`);
    author.sameAs.forEach((profileUrl) =>
      parts.push(
        `<li><a href="${escapeHtml(profileUrl)}" rel="me">${escapeHtml(profileUrl)}</a></li>`,
      ),
    );
    parts.push(`</ul></section>`);
  }

  parts.push(
    para(
      "Shanaya's Driving School is an independent driving school, not ICBC. Confirm current licensing requirements with ICBC. To report a factual error, email book@drivingschoolbc.ca.",
    ),
  );

  return parts.filter(Boolean).join("\n        ");
};

const buildBlogBody = (post, page) => [
  `<article>`,
  `<h1>${escapeHtml(post.title)}</h1>`,
  para(post.description),
  ...buildBylineParts(page, {
    fallback: `By ${post.author}`,
    extra: [
      `${post.datePublished === post.dateModified ? "Published" : "Updated"} ${post.date}`,
      post.readTime,
      post.category,
    ],
  }),
  post.coverHtml,
  post.html,
  post.sourceOrigin === "cms_publication" && post.faqs?.length
    ? `<section><h2>Frequently asked questions</h2>${post.faqs.map((faq) => `<h3>${escapeHtml(faq.question)}</h3>${para(faq.answer)}`).join("")}</section>`
    : null,
  `</article>`,
]
  .filter(Boolean)
  .join("\n        ");

const renderPageHtml = (template, page, content) => {
  const canonical = absoluteUrl(page.canonicalPath ?? page.path);
  const image = page.image ?? defaultImage;
  const type = page.type ?? "website";
  const isCanonicalPage = !page.canonicalPath || absoluteUrl(page.canonicalPath) === absoluteUrl(page.path);
  let html = template;

  html = setTitle(html, page.title);
  html = setCanonical(html, canonical);
  html = setHreflangLinks(html, canonical, page.alternates);
  html = html.replace(/<html\b[^>]*>/i, `<html lang="${escapeHtml(page.htmlLang ?? "en-CA")}" dir="${page.direction === "rtl" ? "rtl" : "ltr"}">`);
  html = setMetaName(html, "description", page.description);
  html = setMetaName(html, "robots", page.robots ?? "index, follow, max-image-preview:large");
  html = setMetaName(html, "author", siteName);
  html = setMetaName(html, "twitter:card", "summary_large_image");
  html = setMetaName(html, "twitter:title", page.title);
  html = setMetaName(html, "twitter:description", page.description);
  html = setMetaName(html, "twitter:image", image);
  html = setMetaName(html, "twitter:image:alt", page.imageAlt ?? `${siteName} branded social preview`);
  html = setMetaProperty(html, "og:type", type);
  html = setMetaProperty(html, "og:locale", page.ogLocale ?? "en_CA");
  html = setMetaProperty(html, "og:site_name", siteName);
  html = setMetaProperty(html, "og:url", canonical);
  html = setMetaProperty(html, "og:title", page.title);
  html = setMetaProperty(html, "og:description", page.description);
  html = setMetaProperty(html, "og:image", image);
  html = setMetaProperty(html, "og:image:alt", page.imageAlt ?? `${siteName} branded social preview`);
  if (page.article && isCanonicalPage) {
    html = setMetaProperty(html, "article:published_time", page.article.datePublished);
    html = setMetaProperty(html, "article:modified_time", page.article.dateModified);
    html = setMetaProperty(html, "article:section", page.article.section);
  }
  html = insertJsonLd(html, "home-page-schema", page.path === "/" ? content.homePageSchema : null);
  html = insertJsonLd(html, "local-business-schema", content.branchData.buildBranchGraph(page.canonicalPath ?? page.path, socialProfileUrls));
  html = insertJsonLd(html, "faq-schema", isCanonicalPage ? buildFaqSchema(page.faqs) : null);
  html = insertJsonLd(
    html,
    "pricing-service-schema",
    isCanonicalPage ? buildPricingServiceSchema(page.pricingOffer, canonical) : null,
  );
  html = insertJsonLd(
    html,
    "article-schema",
    isCanonicalPage ? buildArticleSchema(page, canonical, image, content) : null,
  );
  html = insertJsonLd(
    html,
    "profile-page-schema",
    page.author
      ? content.authorSchema.buildProfilePageJsonLd(siteOrigin, page.author, `${siteOrigin}/#organization`)
      : null,
  );
  html = insertJsonLd(html, "breadcrumb-schema", isCanonicalPage ? buildBreadcrumbSchema(page.breadcrumbs) : null);

  const blogSlug = page.path.match(/^\/blog\/([^/]+)\/$/)?.[1];
  const post = blogSlug ? content.blogPosts.get(blogSlug) : undefined;

  if (blogSlug && !post) {
    throw new Error(`No rendered content for blog post "${blogSlug}" — is it in src/data/blogPosts.tsx?`);
  }

  const landing = content.landingPages.get(page.path);
  const product = content.products.get(page.path);
  const paidLanding = [...content.paidLandingPages.values()].find((entry) =>
    [entry.path, ...entry.aliases].some((path) => `${path}/` === page.path));

  html = setBlogNav(html, content.blogPosts);
  html = setSiteNav(html, page, content);

  if (page.path === "/giftcard/") {
    html = replaceFallback(html, page, () => `<article><h1>Your gift voucher</h1><p>Enable JavaScript to open your gift code and view your driving lesson credit or package.</p><p><a href="/contact">Contact the school</a> if you need help with your voucher.</p></article>`);
    html = html.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
  } else if (paidLanding) {
    html = replaceFallback(html, page, () => [
      `<h1>${escapeHtml(paidLanding.hero.h1)}</h1>`,
      para(paidLanding.hero.subhead),
      ...(paidLanding.id === "road-test" ? [
        `<h2>Road-test car and warm-up</h2>`,
        para("Includes one hour of preparation and use of the school car for your ICBC road test."),
        `<p><a href="/courses/lesson-road-test-prep-course/">Check car availability or view course details</a></p>`,
        `<h2>Mock road test</h2>`,
        para("Practise under test conditions and get instructor feedback. Choose a 60-minute or 90-minute mock evaluation."),
        `<p><a href="/courses/mock-test-evaluation/">Request a mock test or view course details</a></p>`,
        `<p><a href="/courses/road-test-prep-course/">Just need a preparation lesson?</a></p>`,
        para("Select your area for a quote. Saanich enquiries require price and pickup confirmation. No payment to enquire; availability is confirmed before booking. You book your ICBC test separately; no pass is guaranteed."),
      ] : paidLanding.hero.priceHighlights ? [para(paidLanding.hero.priceHighlights.map((rate) => `${rate.detail}: ${rate.label}`).join(" · ")), para("Standard-area rates + GST. Courses, packages and eligible discounts may differ.")] : []),
      para("Free callback. No payment required to enquire."),
      ...(paidLanding.supportProgramme ? [
        `<h2>${escapeHtml(paidLanding.pricingHeading)}</h2>`,
        ...paidLanding.supportProgramme.packages.flatMap((offer) => [
          `<h3>${escapeHtml(offer.name)} — $${offer.price.toLocaleString("en-CA")} CAD + GST</h3>`,
          para(offer.description), para(offer.testCar),
        ]),
        para(paidLanding.supportProgramme.conditions),
        `<h2>What happens if you need another attempt?</h2>`,
        ...paidLanding.supportProgramme.stages.map((stage) => para(`Before attempt ${stage.attempt}: ${stage.lessons} lessons, ${stage.hours} hours. ${stage.condition}. ${stage.detail}`)),
      ] : []),
      `<h2>${escapeHtml(paidLanding.conversion.formHeading)}</h2>`,
      para(paidLanding.conversion.formDescription),
      `<p><a href="tel:+12505423673">Call (250) 542-3673</a>. Enable JavaScript and select Book My Free Consultation to open the enquiry form.</p>`,
      `<h2>Frequently Asked Questions</h2>`,
      ...paidLanding.faqs.map((faq) => `<h3>${escapeHtml(faq.question)}</h3>${para(faq.answer)}`),
    ].join("\n"));
  } else if (page.author) {
    html = replaceFallback(html, page, () => buildAuthorBody(page.author, content));
  } else if (page.path === "/blog/") {
    html = replaceFallback(html, page, () => buildBlogIndexBody(page, content.blogPosts));
  } else if (page.path === "/newcomers-guide/") {
    html = replaceFallback(html, page, () => buildNewcomersGuideBody(page));
  } else if (page.path === "/knowledge-test-guide/") {
    html = replaceFallback(html, page, () => buildKnowledgeTestGuideBody(page));
  } else if (page.path === "/knowledge-test-practice/") {
    html = replaceFallback(html, page, () => buildKnowledgeTestPracticeBody(content.knowledgeTestPractice));
  } else if (page.path === "/faq/") {
    html = replaceFallback(html, page, () => buildFaqBody(content.siteFaqs));
  } else if (page.policy) {
    html = replaceFallback(html, page, () => buildPolicyBody(page.policy));
  } else if (page.path === "/policies/") {
    html = replaceFallback(html, page, () => buildPolicyIndexBody(page, content.policies));
  } else if (post) {
    html = replaceFallback(html, page, () => buildBlogBody(post, page));
  } else if (content.branchData.branchByPath(page.canonicalPath ?? page.path)) {
    html = replaceFallback(html, page, () => renderBranchBody(content.branchData.branchByPath(page.canonicalPath ?? page.path), content.branchData));
  } else if (page.path === content.roadTestAssessment.path) {
    const assessment = content.roadTestAssessment;
    html = replaceFallback(html, page, () => `<article><h1>${escapeHtml(assessment.heading)} — ${escapeHtml(assessment.priceLabel)}</h1><p>${escapeHtml(assessment.intro)}</p><p>${escapeHtml(assessment.duration)}: ${escapeHtml(assessment.priceLabel)}.</p><ul>${assessment.inclusions.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul><p>Request a callback about the $99 CAD + GST road-test assessment. <a href="tel:+12505423673">Call 250-542-3673</a>.</p><h2>A clearer picture of your driving</h2>${assessment.outcomes.map(item => `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p>`).join("")}<h2>Arrange your assessment</h2>${assessment.steps.map(step => `<h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.text)}</p>`).join("")}<h2>Questions before you book</h2>${assessment.faqs.map(faq => `<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`).join("")}<p>This private service does not replace an official ICBC road test. <a href="https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment">ICBC road-test appointment guidance</a>.</p></article>`);
  } else if (page.path === content.freeTrialPage.path) {
    const trial = content.freeTrialPage;
    html = replaceFallback(html, page, () => `<article><h1>${escapeHtml(trial.heading)}</h1><p>${escapeHtml(trial.intro)}</p><p>${escapeHtml(trial.duration)}</p><p id="trial-form">Request your free trial with your name, phone, email, pickup address and preferred date and time. The team will contact you to confirm availability; a request does not reserve an appointment.</p><a href="#trial-form">Request my free trial</a><h2>Selected five-star Google reviews</h2><p>Selected customer excerpts. Individual experiences; results vary.</p>${trial.reviews.map(review => `<blockquote>${escapeHtml(review.quote)}</blockquote><p>${escapeHtml(review.name)} - 5 out of 5 stars. <a href="${escapeHtml(review.reviewUrl)}">Read the full Google review</a></p>`).join("")}<h2>${escapeHtml(trial.overviewTitle)}</h2>${trial.overview.map(text => `<p>${escapeHtml(text)}</p>`).join("")}<h2>What to expect from your free lesson</h2>${trial.expectations.map(item => `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p>`).join("")}<h2>A first step that fits where you are</h2>${trial.audience.map(item => `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p>`).join("")}<h2>Before you send your request</h2><ul>${trial.preparation.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul><h2>How your free trial works</h2>${trial.steps.map(step => `<h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.text)}</p>`).join("")}<h2>Free trial questions</h2>${trial.faqs.map(faq => `<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`).join("")}<p>Call <a href="tel:+12505423673">250-542-3673</a> to arrange your trial.</p></article>`);
  } else if (landing) {
    html = replaceFallback(html, page, () => buildLandingBody(landing));
  } else if (page.path === content.multilingualPage.path) {
    html = replaceFallback(html, page, () => content.multilingualHtml);
  } else if (content.nativeLanguageHtml[page.path]) {
    html = html.replace(fallbackPattern, (_match, start, _body, end) => `${start}${content.nativeLanguageHtml[page.path]}${end}`);
  } else if (content.languageLessonHtml[page.path]) {
    html = replaceFallback(html, page, () => content.languageLessonHtml[page.path]);
  } else if (page.path === content.partnershipsPage.path) {
    html = replaceFallback(html, page, () => content.partnershipsHtml);
  } else if (page.path === content.eraCourseContent.path) {
    html = replaceFallback(html, page, () => `<h1>${escapeHtml(content.eraCourseContent.title)}</h1>${para(content.eraCourseContent.summary)}${content.eraHtml}`);
  } else if (product) {
    html = replaceFallback(html, page, () => buildProductBody(product));
  } else {
    html = setFallbackContent(html, page);
  }

  // Campaign pages use a self-hosted variable Inter font. Start its Latin
  // subset immediately and avoid the blocking Google Fonts stylesheet chain.
  if (paidLanding) {
    html = html.replace(/\s*<link\b[^>]*data-site-font[^>]*>/g, "");
    html = html.replace(/\s*<link\b[^>]*href="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>/g, "");
    html = html.replace("</head>", '<link rel="preload" href="/fonts/inter-latin-3100e775e8.woff2" as="font" type="font/woff2" crossorigin />\n  </head>');
  }

  // The hero poster is the LCP element on the homepage only. Strip its preload
  // from every other route so those pages don't fetch an image they never use.
  if (page.path !== "/") {
    html = html.replace(/\s*<link\b[^>]*data-home-image[^>]*>/g, "");
    html = html.replace(
      /\s*<link rel="preload" as="image" href="\/Misc\/hero-video-poster\.webp"[^>]*>/i,
      "",
    );
  }

  if (page.path === "/") {
    let headingIndex = 0;
    html = html.replace(/<h([1-6])([^>]*)>/g, (tag, level, attributes) => /\bid=/.test(attributes) ? tag : `<h${level} id="home-section-${++headingIndex}"${attributes}>`);
  }
  return html;
};

const writeRouteHtml = async (page, html) => {
  const routePath = page.path === "/" ? sourceIndexPath : path.join(distDir, page.path, "index.html");

  await mkdir(path.dirname(routePath), { recursive: true });
  await writeFile(routePath, html);
};

const template = await readFile(sourceIndexPath, "utf8");

/* vite build restores public_html/index.html from the root index.html before
   this runs. Running the script on its own output instead leaves the previous
   page's copy in the fallback, because setFallbackContent only recognises the
   pristine boilerplate paragraph. Fail loudly rather than ship that. */
if (!/<p>\s*Shanaya's Driving School provides/i.test(template)) {
  throw new Error(
    "public_html/index.html is already generated output — run `npm run build` so vite restores the template first.",
  );
}

const content = await loadSiteContent();
const { blogPosts: blogContent, landingPages: landingContent } = content;
Object.assign(pages.find(page => page.path === "/"), { title: content.homeSeo.title, description: content.homeSeo.description });
// New data-driven service pages join the crawler route registry automatically.
for (const [path, landing] of landingContent) {
  if (!pages.some(page => page.path === path)) {
    pages.push({ path, title: landing.title, description: landing.description,
      image: absoluteUrl(landing.heroImage), faqs: landing.faqs });
  }
}
pages.push({ ...content.roadTestAssessment, robots: "noindex, follow", faqs: [...content.roadTestAssessment.faqs] });
pages.push({ ...content.freeTrialPage, faqs: [...content.freeTrialPage.faqs] });
pages.push({ path: "/giftcard/", title: "Your gift voucher | Shanaya’s Driving School",
  description: "View your driving lesson gift credit or package and booking details.", robots: "noindex, nofollow", faqs: [] });
for (const branch of content.branchData.branchLocations) {
  pages.push({ path: branch.path, title: branch.title, description: branch.description, faqs: branch.faqs,
    breadcrumbs: [{ name: "Home", path: "/" }, { name: branch.label, path: branch.path }] });
}
const legacyLangford = pages.find(page => page.path === "/driving-lessons-langford/");
Object.assign(legacyLangford, { title: "Langford Location | Shanaya's Driving School", description: "Visit our Langford Location in British Columbia, Canada.", canonicalPath: "/locations/langford/", robots: "noindex, follow", faqs: [] });

for (const page of pages) {
  const landing = landingContent.get(page.path);
  if (landing?.pricingOffer) page.pricingOffer = landing.pricingOffer;
  // Expanded service pages share all metadata and FAQs with the React data.
  if (landing?.booking) {
    page.title = landing.title;
    page.description = landing.description;
    page.faqs = landing.faqs;
  }
}

const practicePage = pages.find((page) => page.path === "/knowledge-test-practice/");

if (!practicePage) {
  throw new Error('Missing the "/knowledge-test-practice/" page entry.');
}

practicePage.title = content.knowledgeTestPractice.title;
practicePage.description = content.knowledgeTestPractice.description;
practicePage.faqs = content.knowledgeTestPractice.faqs;
practicePage.breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Class 5 and 7 Knowledge Test Practice", path: "/knowledge-test-practice/" },
];

/* The guide's FAQs and review date are read straight out of src/data rather than
   copied here, so the crawler HTML physically cannot drift from what React
   renders for the same URL. */
const guidePage = pages.find((page) => page.path === "/knowledge-test-guide/");

if (!guidePage) {
  throw new Error('Missing the "/knowledge-test-guide/" page entry.');
}

guidePage.type = "article";
guidePage.faqs = content.knowledgeTestGuide.faqs;
guidePage.article = {
  articleType: "Article",
  headline: "B.C. Class 7 Knowledge Test: Online and In-Person Guide",
  datePublished: content.knowledgeTestGuide.publishedIso,
  dateModified: content.knowledgeTestGuide.modifiedIso,
  section: "Learner Licensing",
  author: content.resolveAuthor(content.knowledgeTestGuide.authorId),
  reviewedBy: content.resolveAuthor(content.knowledgeTestGuide.reviewerId),
};
guidePage.breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "Class 7 Knowledge Test Guide", path: "/knowledge-test-guide/" },
];

/* The legacy beginner route renders the paid beginner-page configuration. Pull
   its visible copy through the loader so the crawler fallback cannot drift. */
const beginnerPage = pages.find((page) => page.path === "/beginner-driving-lessons-victoria/");
const paidBeginnerPage = content.paidLandingPages.get("/lp/beginner-driving-lessons");

if (!beginnerPage || !paidBeginnerPage) {
  throw new Error("Missing the legacy or paid beginner landing-page entry.");
}

beginnerPage.title = paidBeginnerPage.seo.title;
beginnerPage.description = paidBeginnerPage.seo.description;
beginnerPage.faqs = paidBeginnerPage.faqs;
beginnerPage.canonicalPath = `${paidBeginnerPage.path}/`;
for (const paid of content.paidLandingPages.values()) {
  pages.push({
    path: `${paid.path}/`,
    title: paid.seo.title,
    description: paid.seo.description,
    canonicalPath: `${paid.seo.canonicalPath}/`,
    robots: "noindex, follow",
    image: paid.hero.imageAsset ? absoluteUrl(paid.hero.imageAsset) : defaultImage,
    faqs: paid.faqs,
  });
}


/* Same rule for the FAQ hub: title, description and every question come out of
   src/data/siteFaqs.ts, so the crawler HTML and FAQPage schema physically cannot
   drift from what React renders at /faq. Schema wants plain text, so the inline
   [label](href) citations are stripped for that copy only. */
pages.push({ path: content.multilingualPage.path, title: content.multilingualPage.title, description: content.multilingualPage.description, image: `${siteOrigin}${content.multilingualPage.image}`, faqs: content.multilingualPage.faqs });
for (const languagePage of [...content.languageLessonPages, ...content.nativeLanguagePages]) {
  pages.push({ path: languagePage.path, title: languagePage.title, description: languagePage.description, image: `${siteOrigin}${languagePage.image}`, faqs: languagePage.faqs, breadcrumbs: languagePage.breadcrumbs, htmlLang: languagePage.htmlLang, direction: languagePage.direction, ogLocale: languagePage.ogLocale, alternates: languagePage.alternates, imageAlt: languagePage.imageAlt });
}

pages.push({ path: content.partnershipsPage.path, title: content.partnershipsPage.title, description: content.partnershipsPage.description, image: `${siteOrigin}${content.partnershipsPage.image}`, faqs: content.partnershipsPage.faqs });

const eraPage = pages.find(page => page.path === content.eraCourseContent.path);
Object.assign(eraPage, { title: content.eraCourseContent.seoTitle, description: content.eraCourseContent.description, image: `${siteOrigin}${content.eraCourseContent.heroImage}`, faqs: content.eraCourseContent.faqs });

const faqPage = pages.find((page) => page.path === "/faq/");

if (!faqPage) {
  throw new Error('Missing the "/faq/" page entry.');
}

faqPage.title = content.siteFaqs.seo.title;
faqPage.description = content.siteFaqs.seo.description;
faqPage.image = `${siteOrigin}${content.siteFaqs.seo.image}`;
faqPage.faqs = content.siteFaqs.faqs.map((faq) => ({
  question: faq.question,
  answer: content.siteFaqs.answerToPlainText(faq.answer),
}));
faqPage.breadcrumbs = [
  { name: "Home", path: "/" },
  { name: "FAQ", path: "/faq/" },
];

/* Policy routes come straight from src/data/policies.ts, matching the title and
   description formulas SeoManager uses for the same URLs. Adding a policy adds
   its route here, and assertSitemapCoverage then requires the sitemap entry
   before the build passes. */
pages.push({
  path: "/policies/",
  title: withBrand("Policies"),
  description:
    "Review Shanaya's Driving School policies for student safety, health and illness, student services, road tests, cancellations, privacy, payments, and website terms.",
  robots: "noindex, follow",
  breadcrumbs: [
    { name: "Home", path: "/" },
    { name: "Policies", path: "/policies/" },
  ],
});

for (const policy of content.policies) {
  pages.push({
    path: `${policy.href.replace(/\/?$/, "/")}`,
    title: withBrand(policy.label),
    description: policy.cardDescription,
    robots: policy.status === "proposed" ? "noindex, follow" : undefined,
    policy,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Policies", path: "/policies/" },
      { name: policy.label, path: `${policy.href.replace(/\/?$/, "/")}` },
    ],
  });
}

/* Author profile pages are driven entirely by src/data/authors.ts: publishing an
   author adds its route here, and nothing is pre-rendered while the registry is
   empty. assertSitemapCoverage then requires the new /authors/<id>/ URL in
   public/sitemap.xml before the build passes. */
for (const author of content.authors) {
  pages.push({
    path: `/authors/${author.id}/`,
    title: withBrand(`${author.name}, ${author.jobTitle}`),
    description: author.summary,
    image: author.image ? `${siteOrigin}${author.image}` : undefined,
    author,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: author.name, path: `/authors/${author.id}/` },
    ],
  });
}

/* CMS publications join the same route registry as code-authored posts. An
   existing slug replaces its static metadata; a new slug creates a new
   pre-rendered route without requiring a source-code entry. */
for (const [slug, post] of blogContent) {
  const path = `/blog/${slug}/`;
  let page = pages.find((candidate) => candidate.path === path);
  if (!page) {
    page = { path };
    pages.push(page);
  }

  page.title = post.seoTitle ?? withBrand(post.title);
  page.description = post.description;
  page.type = "article";
  page.image = post.heroImage ? absoluteUrl(post.heroImage) : defaultImage;
  page.imageAlt = post.heroImageAlt;
  page.robots = post.robots ?? "index, follow";
  page.canonicalPath = post.canonicalPath;
  page.faqs = post.faqSchemaEnabled === false ? [] : post.faqs ?? [];
  page.article = {
    articleType: post.schemaType ?? "BlogPosting",
    headline: post.title,
    section: post.category,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    authorName: post.authorName,
    reviewerName: post.reviewerName,
  };
}

/* Give every post its breadcrumb trail and resolve its named author the same way
   src/ does, so neither Article.author nor BreadcrumbList in the crawler HTML can
   disagree with what React renders for the same URL. */
for (const page of pages) {
  const slug = page.path.match(/^\/blog\/([^/]+)\/$/)?.[1];
  const post = slug ? blogContent.get(slug) : undefined;

  if (!post) {
    continue;
  }

  /* Mirrors the visible Home / Blog / <category> trail in src/pages/BlogPost.tsx.
     Google only renders breadcrumb rich results when the markup matches what the
     reader sees, so the last crumb is the category shown there, not the headline. */
  page.breadcrumbs = post.breadcrumbSchemaEnabled === false ? [] : [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog/" },
    { name: post.category, path: page.path },
  ];
  page.canonicalPath = post.canonicalPath;

  if (!page.article) {
    continue;
  }

  page.faqs = post.faqs;
  page.article.author = content.resolveAuthor(post.authorId);
  page.article.reviewedBy = content.resolveAuthor(post.reviewedById);
  page.article.authorName = post.authorName;
  page.article.reviewerName = post.reviewerName;
}

/* The page entries above duplicate metadata that already lives in src/, and the
   two have silently drifted before. Fail the build rather than ship a page whose
   crawler HTML disagrees with what React renders for the same URL. */
const assertMetadataInSync = () => {
  const problems = [];
  const compare = (label, source, expected, actual) => {
    for (const [field, want] of Object.entries(expected)) {
      if (JSON.stringify(actual[field]) !== JSON.stringify(want)) {
        problems.push(
          `  ${label} → ${field}\n    generator: ${JSON.stringify(actual[field])}\n    ${source}: ${JSON.stringify(want)}`,
        );
      }
    }
  };

  for (const page of pages) {
    const slug = page.path.match(/^\/blog\/([^/]+)\/$/)?.[1];
    const post = slug && blogContent.get(slug);

    if (post) {
      compare(
        slug,
        "blogPosts",
        {
          title: post.seoTitle ?? withBrand(post.title),
          canonicalPath: post.canonicalPath,
          faqs: post.faqs ?? [],
          description: post.description,
          "article.headline": post.title,
          "article.datePublished": post.datePublished,
          "article.dateModified": post.dateModified,
          "article.section": post.category,
        },
        {
          title: page.title,
          canonicalPath: page.canonicalPath,
          description: page.description,
          faqs: page.faqs ?? [],
          "article.headline": page.article?.headline,
          "article.datePublished": page.article?.datePublished,
          "article.dateModified": page.article?.dateModified,
          "article.section": page.article?.section,
        },
      );
      continue;
    }

    const landing = landingContent.get(page.path);
    if (landing) {
      compare(
        page.path,
        "seoLandingPages",
        { title: landing.title, description: landing.description, faqs: landing.faqs },
        { title: page.title, description: page.description, faqs: page.faqs ?? [] },
      );
    }
  }

  if (problems.length) {
    throw new Error(`Page metadata is out of sync with src/data/:\n${problems.join("\n")}`);
  }
};

assertMetadataInSync();

/* The base sitemap remains hand-maintained for non-blog pages. Blog entries are
   reconciled from the published inventory so a CMS publish can add a new route,
   update lastmod, or omit a noindex/canonicalized article during deployment. */
const reconcilePublishedBlogSitemap = async () => {
  const sitemapPath = path.join(distDir, "sitemap.xml");
  let sitemap = await readFile(sitemapPath, "utf8");
  const blogPages = new Map(
    pages
      .filter((page) => /^\/blog\/[^/]+\/$/.test(page.path))
      .map((page) => [page.path, page]),
  );

  sitemap = sitemap.replace(/\s*<url>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g, (block, loc) => {
    const pathname = String(loc).replace(siteOrigin, "");
    const page = blogPages.get(pathname);
    if (!page) return block;
    const indexable = !String(page.robots ?? "").includes("noindex")
      && (!page.canonicalPath || absoluteUrl(page.canonicalPath) === absoluteUrl(page.path));
    if (!indexable) return "";
    blogPages.delete(pathname);
    const lastmod = page.article?.dateModified;
    return lastmod
      ? block.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${escapeHtml(lastmod)}</lastmod>`)
      : block;
  });

  const additions = [...blogPages.values()].flatMap((page) => {
    const indexable = !String(page.robots ?? "").includes("noindex")
      && (!page.canonicalPath || absoluteUrl(page.canonicalPath) === absoluteUrl(page.path));
    if (!indexable) return [];
    return [
      "  <url>",
      `    <loc>${siteOrigin}${page.path}</loc>`,
      `    <lastmod>${page.article?.dateModified ?? new Date().toISOString().slice(0, 10)}</lastmod>`,
      "    <changefreq>monthly</changefreq>",
      "    <priority>0.7</priority>",
      "  </url>",
    ].join("\n");
  });

  if (additions.length) sitemap = sitemap.replace(/\s*<\/urlset>\s*$/, `\n${additions.join("\n")}\n</urlset>\n`);
  await writeFile(sitemapPath, sitemap);
};

await reconcilePublishedBlogSitemap();

/* Both directions still matter for every route: a missing entry hides a live
   page, and a stale entry points crawlers at a 404. */
const assertSitemapCoverage = async () => {
  const sitemapPath = path.join(distDir, "sitemap.xml");
  const sitemap = await readFile(sitemapPath, "utf8");
  const listed = new Set(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.replace(siteOrigin, "")),
  );
  /* Noindex routes and pages canonicalized elsewhere must be absent from the
     sitemap, which should list only the preferred indexable URLs. */
  const indexable = pages.filter(
    (page) =>
      !String(page.robots ?? "").includes("noindex") &&
      (!page.canonicalPath || absoluteUrl(page.canonicalPath) === absoluteUrl(page.path)),
  );
  const noIndexed = pages.filter((page) => String(page.robots ?? "").includes("noindex"));
  const canonicalizedElsewhere = pages.filter(
    (page) => page.canonicalPath && absoluteUrl(page.canonicalPath) !== absoluteUrl(page.path),
  );

  const generated = new Set(indexable.map((page) => page.path));
  const missing = [...generated].filter((page) => !listed.has(page));
  const stale = [...listed].filter((loc) => !generated.has(loc));
  const wrongfullyListed = [...noIndexed, ...canonicalizedElsewhere].filter((page) => listed.has(page.path));

  if (missing.length || stale.length || wrongfullyListed.length) {
    throw new Error(
      [
        "public/sitemap.xml is out of sync with the pre-rendered routes:",
        ...missing.map((page) => `  missing from sitemap: ${page}`),
        ...stale.map((loc) => `  in sitemap but not generated: ${loc}`),
        ...wrongfullyListed.map((page) => `  non-canonical route must not be in sitemap: ${page.path}`),
      ].join("\n"),
    );
  }
};

await assertSitemapCoverage();

for (const page of pages) {
  await writeRouteHtml(page, renderPageHtml(template, page, content));
}

console.log(
  `Generated static SEO HTML for ${pages.length} routes (${blogContent.size} blog posts pre-rendered).`,
);
