// $99 offer requested by the owner on December 2, 2026.
// Owner confirmed: 90 minutes, excluding GST, school dual-control car, one report, feedback and discussion.
// December 11 clarification: readiness check plus identified issues and improvement advice; distinct from the $49.99 Mock Test.
export const roadTestAssessment = {
  path: "/lp/road-test-assessment/",
  title: "$99 Road Test Assessment | Victoria & Langford",
  description: "Check your road-test readiness, understand driving issues and get improvement advice in a $99 CAD + GST, 90-minute assessment with Shanaya’s Driving School.",
  heading: "Road Test Assessment",
  price: 99,
  priceLabel: "$99 CAD + GST",
  duration: "90 minutes",
  inclusions: ["School dual-control car for your assessment", "One report on how your session went", "Instructor feedback and discussion"],
  image: "/vehicles/school-car-parked-960-16053d4845.webp",
  intro: "Check your road-test readiness, understand the issues in your driving and discuss how to improve. Your 90-minute assessment includes our dual-control car, a session report and instructor feedback.",
  outcomes: [
    { title: "See where you stand", text: "Get your instructor’s view on your road-test readiness during a 90-minute private assessment in the school’s dual-control car." },
    { title: "Understand what needs work", text: "Identify driving issues through instructor feedback and one report on how your session went." },
    { title: "Plan your next step", text: "Discuss the feedback with your instructor and identify what to focus on in your next practice sessions." },
  ],
  steps: [
    { title: "Request a callback", text: "Leave your name, phone number and email. Tell the team you’re interested in the $99 road-test assessment." },
    { title: "Confirm the arrangements", text: "Discuss your licence stage, test plans, location and a suitable appointment time with the team." },
    { title: "Attend your assessment", text: "Meet your instructor and discuss your driving preparation and next steps." },
  ],
  faqs: [
    { question: "How is this different from the $49.99 Mock Test?", answer: "The $49.99 CAD plus applicable taxes Mock Test is a focused readiness check with a verbal result. The $99 CAD plus GST Road-Test Assessment also identifies driving issues and gives you feedback on how to improve. It includes a session report and instructor discussion." },
    { question: "What does the $99 assessment include?", answer: "The promotional price is $99 CAD plus GST for a 90-minute road-test assessment. It includes a readiness check, identification of driving issues and advice on how to improve, plus use of the school’s dual-control car, one session report and instructor discussion. All of this takes place within the 90-minute appointment." },
    { question: "Is GST included in the price?", answer: "No. The $99 CAD assessment price is before GST. GST is added at checkout." },
    { question: "Is this the official ICBC road test?", answer: "No. This is a private assessment with Shanaya’s Driving School. It does not replace the official ICBC road test, issue a licence or guarantee a pass." },
    { question: "Who is this assessment for?", answer: "Drivers preparing for a road test who want to discuss their current driving and what to work on next. Tell the team your licence stage and experience so they can confirm the session is suitable." },
    { question: "Can I request an assessment after an unsuccessful test?", answer: "Yes. Tell the team about your previous attempt and bring your feedback to discuss what you want to work on." },
    { question: "Does requesting a callback book my appointment?", answer: "No. Your request is an enquiry. The team will contact you to confirm availability and the arrangements before an assessment is booked." },
    { question: "Where can I arrange my assessment?", answer: "Contact our team in Victoria or Langford. Share your preferred location so we can confirm the meeting point and availability." },
  ],
} as const;
