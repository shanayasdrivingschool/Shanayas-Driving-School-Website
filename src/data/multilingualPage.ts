import { languageLessonDetailFaqs } from "./languageLessonFacts";
import { vehiclePhotos } from "@/data/vehiclePhotos";
import { instructorLanguages, languageAvailabilityNotice } from "./lessonLanguages";

export const multilingualPage = {
  path: "/multilingual-driving-lessons/",
  title: "Multilingual Driving Lessons | Victoria & Langford",
  description: "Driving lessons in English, Hindi, Punjabi and Urdu in Victoria and Langford. Read translated information and ask about AI-assisted communication.",
  image: vehiclePhotos[1].src,
  languages: instructorLanguages.map(language => language.name),
  heading: "Driving lessons. In a language you know.",
  intro: "Our instructors speak English, Hindi, Punjabi and Urdu. Tell us what helps you feel comfortable.",
  languageHeading: "Languages we teach in.",
  languageText: languageAvailabilityNotice,
  benefits: [
    { title: "Ask in your own words", text: "Ask us to explain a driving term or repeat an instruction. Start with the questions that matter to you." },
    { title: "Share what helps you learn", text: "More time for questions? Help with English driving terms? Tell us what would make your lessons easier to follow." },
    { title: "Know the arrangements first", text: "Discuss your language preference, lesson options and price with us before you decide to book." },
  ],
  steps: [
    { title: "Tell us your language", text: "Use the form or call. You can write your language preference in your own language." },
    { title: "Discuss your learning goals", text: "Share your experience, location and what would help you feel comfortable during lessons." },
    { title: "Confirm before booking", text: "We’ll confirm the support available, instructor availability and lesson arrangements with you." },
  ],
  faqs: [
    ...languageLessonDetailFaqs,
    { question: "Can I request any language?", answer: languageAvailabilityNotice },
    { question: "Which languages are available for my lessons?", answer: languageAvailabilityNotice },
    { question: "Can I ask for help understanding English driving terms?", answer: "Yes. Include that preference in your enquiry, along with any terms or explanations you would like help with. We’ll discuss how your lessons can support your learning goals." },
    { question: "Does sending a request reserve a lesson?", answer: "No. The form starts a conversation about your language preference and lessons. We’ll contact you to confirm available support, scheduling, lesson details and price before a booking is made." },
  ],
};
