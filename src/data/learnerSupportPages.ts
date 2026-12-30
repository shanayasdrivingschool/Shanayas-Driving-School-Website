import type { SeoLandingPage, SeoLandingPageRelatedLink } from "./seoLandingPages";

export const learnerConcernLinks: SeoLandingPageRelatedLink[] = [
  { label: "I'm nervous about driving", href: "/nervous-driver-lessons-victoria/", description: "Start with a free trial and discuss what would help you learn." },
  { label: "Driving lessons feel expensive", href: "/driving-lesson-discounts-victoria/", description: "Explore seasonal promotions, Heroes discounts and the terms to confirm." },
  { label: "I don't feel I'm improving", href: "/driving-lesson-progress-victoria/", description: "Turn a general concern into specific feedback and a next practice goal." },
  { label: "Am I ready for my road test?", href: "/road-test-readiness-victoria/", description: "Discuss readiness and compare the different assessment formats." },
];

const localService = {
  serviceAreaTitle: "Victoria and Langford",
  serviceAreas: ["Victoria", "Langford"],
  serviceAreaNote: "Tell us your preferred location and time. The team confirms availability and meeting arrangements before your appointment. Assessment pickup arrangements depend on the service booked.",
};

const related = (path: string) => [
  ...learnerConcernLinks.filter((link) => link.href !== `${path}/`),
  { label: "Driving lesson FAQs", href: "/faq/", description: "Search answers about lessons, offers, booking and road-test preparation." },
];

export const learnerSupportPages: SeoLandingPage[] = [
  {
    id: "driving-lesson-discounts-victoria",
    path: "/driving-lesson-discounts-victoria",
    title: "Driving Lesson Discounts & Offers in Victoria, BC",
    metaDescription: "Explore Shanaya's seasonal driving lesson offers and police/firefighter discounts in Victoria. Check eligibility, offer terms and your total before booking.",
    eyebrow: "Lesson costs and offers",
    h1: "Driving lesson discounts in Victoria, BC",
    heroDescription: "Lessons feel expensive? Ask about seasonal promotions and Heroes discounts, then compare the final price for the training you need.",
    heroImage: "/landing/driving-instructor-victoria.webp",
    targetKeyword: "driving lesson discounts Victoria BC",
    introTitle: "Find the offer that applies to your booking",
    intro: [
      "Shanaya's Driving School runs promotions throughout the year, including Christmas and New Year offers, and provides Heroes discounts for police officers and firefighters. Ask our team which offer applies to your lesson or package before you pay.",
      "The standard lesson rate in Victoria and Langford is $89 CAD for 60 minutes or $133.50 CAD for 90 minutes, before GST. A promotion can change an eligible booking's price; the amount, eligible services and booking dates depend on the offer. Your itemised total should show the discount, tax and any additional charges.",
    ],
    ...localService,
    primaryCtaLabel: "Ask about current offers",
    sections: [
      {
        title: "Christmas, New Year and other seasonal promotions",
        body: "We run seasonal offers at different points in the year. A holiday name alone does not tell you which lessons qualify or when the offer ends. Share the course or lesson you want and your preferred dates so the team can confirm the applicable promotion.",
        bullets: ["Confirm the discount amount and eligible lesson or package", "Check the booking window and any lesson-use deadline", "Ask whether a code is needed and how to apply it before payment"],
        source: { label: "Ask the team about available promotions", href: "/contact/" },
      },
      {
        title: "Heroes discounts for police officers and firefighters",
        body: "Police officers and firefighters can ask about our Heroes discount when arranging lessons. Tell the team which service you want and whether you are paying personally or through an employer. We will confirm eligibility, any verification needed and the price for your booking. Do not send employment identification through a public message; ask the team how to verify eligibility.",
        source: { label: "Enquire about the Heroes discount", href: "/contact/" },
      },
      {
        title: "Check funding and offer-combination rules",
        body: "Under our general Promotions & Discounts Policy, discounts apply to self-funded students. Employer-funded, reimbursed or otherwise sponsored training uses the standard published rate. Only one promotion applies unless the school agrees otherwise in writing, and discounts are not applied retroactively to bookings made before an offer began. Specific offer terms take precedence where they differ from the general policy.",
        source: { label: "Read the Promotions & Discounts Policy", href: "/policies/promotions-and-discounts/" },
      },
      {
        title: "Compare the total, not just the percentage",
        body: "Two offers are only comparable when they cover the same service. Check the lesson duration, number of sessions and whether an assessment or test-day vehicle is included. Ask about meeting arrangements and any extra charge before deciding. A larger package is useful only if its contents serve your learning goals.",
        bullets: ["Service and number of sessions", "Minutes per session and what is included", "Discount in Canadian dollars, GST and final total", "Pickup arrangements, add-ons and cancellation terms"],
        source: { label: "Compare lesson costs and inclusions", href: "/blog/driving-lessons-cost-victoria-bc-2026/" },
      },
      {
        title: "Not sure where to start? Request a free trial",
        body: "If you are nervous or unsure what training to book, request a free 30–60 minute trial. Share your experience and goals before choosing further lessons. The team confirms the duration, time and pickup arrangements; submitting a request does not reserve an appointment automatically.",
        source: { label: "Request a free trial lesson", href: "/free-trial/" },
      },
    ],
    booking: {
      title: "Get a clear price before you pay",
      body: "Send the team your lesson goal, preferred dates and the offer you are asking about. Confirm the written booking summary before payment.",
      checklist: ["The lesson, package or assessment you want", "Your preferred dates and pickup location", "Whether you pay personally or through another organization", "The eligible offer, final total and cancellation terms"],
      ctaHref: "/contact/", ctaLabel: "Ask about current offers",
    },
    faqs: [
      { question: "Does Shanaya's offer driving lesson discounts?", answer: "Yes. We run promotions throughout the year, including Christmas and New Year offers, and provide Heroes discounts for police officers and firefighters. The available discount and eligible services depend on the offer. Confirm the terms and final total before paying." },
      { question: "Can I combine a Heroes discount with a seasonal promotion?", answer: "Under the general policy, only one promotion applies unless the school agrees otherwise in writing. Ask the team to confirm which offer applies to your booking before payment; do not assume discounts can be added together." },
      { question: "Does an employer-funded lesson qualify for a discount?", answer: "Under the general Promotions & Discounts Policy, sponsored, employer-paid or reimbursed training is billed at the standard published rate. Explain who ultimately pays so the team can confirm the correct quote. Specific offer terms take precedence where they differ." },
      { question: "Is the free trial a full 60-minute lesson?", answer: "The free trial lasts 30–60 minutes depending on the instructor, circumstances and availability. The team confirms its duration and appointment arrangements after you submit a request; a full 60-minute slot is not automatic." },
    ],
    relatedLinks: related("/driving-lesson-discounts-victoria"),
    relatedLinksTitle: "Help with your next decision",
  },
  {
    id: "driving-lesson-progress-victoria",
    path: "/driving-lesson-progress-victoria",
    title: "Not Improving in Driving Lessons? | Victoria, BC",
    metaDescription: "Feeling stuck in driving lessons? See how Shanaya's uses clear feedback and guided practice, with questions to discuss progress and plan your next lesson.",
    eyebrow: "Understand your progress",
    h1: "Not feeling progress in your driving lessons?",
    heroDescription: "Find out what went wrong, what needs to change and what to practise next. Your learning is the focus.",
    heroImage: "/landing/driving-instructor-victoria.webp",
    targetKeyword: "not improving in driving lessons Victoria",
    introTitle: "Make the next lesson's goal specific",
    intro: [
      "If you feel stuck, ask your instructor to identify the issue, explain the change you are working on and agree a goal for your next lesson. At Shanaya's Driving School, we explain what went wrong and guide you through practice so you can understand what has changed and what still needs attention.",
      "In our Victoria and Langford lessons, we help you move beyond familiar tasks into more challenging practice when your skills and the conditions allow. Feeling nervous is something to work through together. You can ask questions, request a break and discuss the next step; progress does not follow a guaranteed lesson count.",
    ],
    ...localService,
    primaryCtaLabel: "Discuss your lesson goals",
    sections: [
      {
        title: "Turn 'I keep getting it wrong' into a useful question",
        body: "Bring one situation you want to understand. Ask the instructor to describe what they observed, what needs to change and how the next practice task will address it. A specific explanation gives you something to discuss again at the end of the lesson.",
        bullets: ["What was the main issue in that attempt?", "What change are we working on?", "What will we look for when we review it?"],
      },
      {
        title: "Guidance first, then a suitable challenge",
        body: "Our teaching approach combines explanations, guided practice and repetition where needed. We help you attempt the next challenge rather than stay only with familiar tasks, while your instructor considers your current skills and the conditions. Tell your instructor when you need an explanation repeated or want to discuss the pace.",
        source: { label: "How we support nervous learners", href: "/nervous-driver-lessons-victoria/" },
      },
      {
        title: "A simple progress discussion worksheet",
        body: "Use these prompts in your own notes before and after a lesson. This is a discussion aid, not an official score or a promise of a written school report. You do not need to fill every line; the purpose is to leave with a clear next step.",
        bullets: ["My goal today: the situation or skill I want help with", "Instructor's observation: what happened and what needs to change", "Practice focus: the task we agreed to work on", "End-of-lesson review: what changed and what still needs attention", "Next lesson: the goal we agreed and the questions I still have"],
      },
      {
        title: "If the same issue keeps coming back",
        body: "Bring your notes to the next lesson and ask what the instructor recommends changing in the practice plan. Explain which part is unclear: understanding the instruction, remembering it during the task or applying it in a different situation. Ask what the next lesson is intended to achieve before buying more sessions.",
        source: { label: "Discuss lesson planning and lesson counts", href: "/blog/how-many-driving-lessons-before-victoria-driving-test/" },
      },
      {
        title: "Separate feeling better from test preparation",
        body: "Feeling more comfortable is useful feedback, but discuss your driving performance separately with your instructor. In your final preparation lessons, the instructor will discuss readiness and any remaining practice. If you want a separate assessment, choose the format that provides the level of feedback you need.",
        source: { label: "Compare road-test readiness options", href: "/road-test-readiness-victoria/" },
      },
    ],
    booking: {
      title: "Tell us what you want to improve",
      body: "Already taking lessons? Bring a specific question to your next session. If you are considering lessons with Shanaya's, contact us about your goals or use the free-trial request linked below.",
      checklist: ["Your driving experience and licence stage", "One situation you want help understanding", "What feedback or practice you have already had", "What you want the next lesson to focus on"],
      ctaHref: "/contact/", ctaLabel: "Discuss your lesson goals",
    },
    faqs: [
      { question: "What should I do if I don't feel I'm improving in driving lessons?", answer: "Ask for a specific explanation of the issue, the change you are practising and the next lesson's goal. At Shanaya's, we combine clear feedback with guided practice and review what still needs attention. Bring a recurring concern to your instructor rather than judge progress only by the number of lessons." },
      { question: "Will you help me attempt harder tasks if I am nervous?", answer: "Yes. We guide you towards more challenging practice when your current skills and the conditions make it appropriate. You can ask questions, request a break and discuss the pace. The aim is useful learning with support, without a fixed deadline or a promise that nerves will disappear." },
      { question: "Do I receive a written report after every driving lesson?", answer: "A written report is not promised for every ordinary lesson. Use the worksheet prompts for your own discussion notes and confirm any reporting requirement before booking. The separate $99 Road-Test Assessment includes a session report under its own terms." },
      { question: "Can I try a lesson before choosing a package?", answer: "You can request our free 30–60 minute trial to discuss your starting point and goals. The team will confirm availability, duration and meeting arrangements. You can discuss further lessons separately after the trial." },
    ],
    relatedLinks: [...related("/driving-lesson-progress-victoria"), { label: "Request a free trial", href: "/free-trial/", description: "Discuss your starting point before choosing further lessons." }],
    relatedLinksTitle: "Continue planning your lessons",
  },
  {
    id: "road-test-readiness-victoria",
    path: "/road-test-readiness-victoria",
    title: "Am I Ready for My Road Test? | Victoria, BC",
    metaDescription: "Discuss road-test readiness with Shanaya's in Victoria. Compare a focused mock check, a detailed assessment and test-style practice before choosing your next step.",
    eyebrow: "Before your road test",
    h1: "Am I ready for my road test?",
    heroDescription: "Get clear feedback on your preparation, understand what still needs work and choose an assessment that answers your question.",
    heroImage: "/landing/driving-instructor-victoria.webp",
    targetKeyword: "am I ready for my road test Victoria",
    introTitle: "Start with a readiness discussion",
    intro: [
      "In your final preparation lessons at Shanaya's Driving School, your instructor will discuss your driving, explain whether further practice is recommended and help you understand your readiness. Ask what supports that recommendation and what still needs attention.",
      "You can also book a separate mock test or assessment in Victoria. Choose a focused readiness result, a fuller review of driving issues or test-style practice. These are different services: a school assessment is not an official ICBC result and cannot guarantee a pass.",
    ],
    ...localService,
    primaryCtaLabel: "Discuss your readiness",
    sections: [
      {
        title: "Questions for your final preparation lessons",
        body: "Ask for a clear recommendation before deciding your next step. This conversation should help you understand the reason for further practice or an assessment. It is not a self-scoring test and does not determine your licensing eligibility.",
        bullets: ["What is your assessment of my readiness, and why?", "Which parts of my driving still need attention?", "What should our next practice session focus on?", "Would a separate assessment add useful feedback?"],
      },
      {
        title: "$49.99 Mock Test: a focused readiness result",
        body: "This promotional check is $49.99 CAD plus applicable taxes for 30 minutes, including a verbal readiness result. No additional lesson purchase is required. It does not include detailed issue analysis, improvement coaching, a written report, a full-length road-test simulation, pickup/drop-off or a test-day vehicle rental. It may not cover every skill or manoeuvre.",
        bullets: ["Purpose: a focused opinion on current readiness", "Starts and ends at the designated Saanich meeting location in the offer terms", "Subject to instructor/vehicle availability and confirmed booking"],
        source: { label: "Check $49.99 Mock Test terms and meeting arrangements", href: "/policies/49-99-road-test-readiness-assessment/" },
      },
      {
        title: "$99 Road-Test Assessment: readiness plus what to improve",
        body: "This promotional assessment is $99 CAD plus GST for 90 minutes. It includes a readiness check, identification of driving issues and advice on how to improve, use of the school's dual-control car, one session report and instructor discussion. All of this takes place within the appointment. Confirm scheduling and meeting arrangements before booking.",
        source: { label: "View the $99 Road-Test Assessment", href: "/lp/road-test-assessment/" },
      },
      {
        title: "Mock Test Evaluation: test-style practice and feedback",
        body: "The standard Mock Test Evaluation is $120 CAD plus GST for one 60-minute session. It provides a road-test simulation with feedback and an improvement plan. Ask what the session will cover when you book. Practising in test-like conditions does not promise an exact ICBC route, every possible manoeuvre or the same result on test day.",
        source: { label: "View Mock Test Evaluation", href: "/courses/mock-test-evaluation/" },
      },
      {
        title: "Choose by the answer you need",
        body: "If you want a focused readiness opinion, ask about the $49.99 check. If you need issues explained and advice on improvement, consider the $99 assessment. If your goal is a rehearsal with feedback, discuss the standard Mock Test Evaluation. If you already know what needs practice, ask about a targeted lesson instead. Confirm current offer availability and the complete price before paying.",
        source: { label: "Talk through the options", href: "/contact/" },
      },
      {
        title: "Check appointment arrangements separately",
        body: "Driving feedback and appointment preparation are separate tasks. ICBC's appointment page explains identification, payment and vehicle requirements. Read those instructions for your booking and confirm eligibility directly with ICBC. If you are preparing for another attempt, bring your previous test feedback to discuss; ICBC recommends reviewing it before retesting.",
        source: { label: "ICBC: prepare for your road test appointment", href: "https://www.icbc.com/driver-licensing/visit-dl-office/Prepare-road-test-appointment" },
      },
    ],
    booking: {
      title: "Choose the right readiness appointment",
      body: "Tell us which question you want answered before choosing a service. The team confirms the format, total price, availability and meeting arrangements.",
      checklist: ["Your licence stage and test date, if booked", "Your instructor's feedback or previous road-test feedback", "Whether you want a readiness result, detailed advice or a rehearsal", "The service's duration, inclusions, taxes and meeting point"],
      ctaHref: "/contact/", ctaLabel: "Discuss your readiness",
    },
    faqs: [
      { question: "Will my instructor tell me if I am ready for my road test?", answer: "In your final preparation lessons, your Shanaya's instructor will discuss your driving and whether more practice is recommended. Ask what supports that view and what still needs attention. Their advice helps you plan; it is not an official ICBC decision or a pass guarantee." },
      { question: "Does the $49.99 Mock Test cover everything on the ICBC road test?", answer: "No. It is a 30-minute focused check with a verbal readiness result, not a full-length simulation. It may not cover every skill or manoeuvre and excludes detailed coaching and written reports. Choose the service that matches the feedback you need." },
      { question: "Which assessment includes advice on improving my driving?", answer: "The $99 CAD plus GST Road-Test Assessment includes identified driving issues, improvement advice, a session report and discussion within 90 minutes. The standard 60-minute Mock Test Evaluation also provides simulation feedback and an improvement plan for $120 CAD plus GST. These are separate from the $49.99 readiness-only check." },
      { question: "Does booking an assessment include a car for my official test?", answer: "Do not assume it does. Use of the school car during an assessment is different from a test-day vehicle booking. The $49.99 check expressly excludes road-test vehicle rental. Confirm any test-day vehicle service separately." },
    ],
    relatedLinks: [...related("/road-test-readiness-victoria"), { label: "Road-test preparation lessons", href: "/road-test-prep/", description: "Discuss targeted preparation when you know what needs practice." }],
    relatedLinksTitle: "Plan your next step",
  },
];
