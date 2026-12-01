export const freeTrialPage = {
  path: "/free-trial/",
  title: "Free Trial Driving Lesson in Victoria & Langford",
  description: "Request a free 30–60 minute driving trial with Shanaya’s. Share your pickup address and preferred time; our team will confirm your lesson arrangements.",
  heading: "Your first drive starts with a free trial.",
  intro: "Meet your instructor, get a feel for learning with us, and talk about the driving skills you want to build. A friendly first step in Victoria and the Westshore.",
  duration: "Your free trial lasts 30–60 minutes, depending on the instructor, circumstances and availability. We’ll confirm the duration and meeting arrangements with you before the lesson.",
  image: "/vehicles/school-car-parked-960-16053d4845.webp",
  steps: [
    { title: "Tell us what works for you", text: "Share your contact details, pickup address and preferred date and time." },
    { title: "We confirm your trial", text: "Our team checks instructor availability and contacts you to agree on the time, meeting point and duration." },
    { title: "Meet your instructor", text: "Discuss your experience and goals, get familiar with the training car and agree on a suitable starting point." },
  ],
  faqs: [
    { question: "Is the trial lesson free?", answer: "Yes. This is a free trial driving lesson. You do not need to enter payment details to request it." },
    { question: "How long will my trial be?", answer: "The free trial lasts between 30 and 60 minutes. The exact length depends on the instructor, circumstances and availability. Our team will confirm the duration before your lesson; submitting a request does not reserve a full hour." },
    { question: "Is my preferred time booked immediately?", answer: "Your form confirms that we have received your request. Your preferred date and time are not a reserved appointment. Our team will contact you by phone or email to confirm availability and the final arrangements." },
    { question: "Can you pick me up?", answer: "Enter your preferred pickup address and city. We’ll confirm whether we can meet there when arranging your trial. If you continue with a course or package, you may nominate up to two school-approved pickup/drop-off addresses in total; changes require advance school approval." },
    { question: "What if I’m new to driving or feel nervous?", answer: "Tell us in the optional notes. We can discuss your experience, licence stage and concerns before confirming a suitable first session. You can ask about the car and how the lesson will work before you begin." },
  ],
} as const;

export const trialTimeOptions = ["Morning · 9 AM–12 PM", "Afternoon · 12–5 PM", "Evening · 5–9 PM", "Any time — I’m flexible"] as const;
export const victoriaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Vancouver", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
