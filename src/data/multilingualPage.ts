import { languageLessonDetailFaqs } from "./languageLessonFacts";
import { vehiclePhotos } from "@/data/vehiclePhotos";
import { lessonLanguages } from "./lessonLanguages";

export const multilingualPage = {
  path: "/multilingual-driving-lessons/",
  title: "Multilingual Driving Lessons | Victoria & Langford",
  description: "Explore eight lesson languages in Victoria and Langford, including Punjabi, Mandarin, Cantonese, Tagalog and French. Confirm availability before booking.",
  image: vehiclePhotos[1].src,
  languages: lessonLanguages.map(language => language.name),
  heading: "Driving lessons. In a language you know.",
  intro: "Learn in English, Punjabi, Hindi, Urdu, Mandarin, Cantonese, Tagalog or French. Tell us what helps you feel comfortable.",
  languageHeading: "Languages we teach in.",
  languageText: "We teach in English, Punjabi, Hindi, Urdu, Mandarin, Cantonese, Tagalog and French, subject to instructor availability. Prefer another language? Tell us what you need. We’ll confirm available support before you book.",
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
    { question: "Can I request any language?", answer: "Yes. You can request any language using the form or by contacting us. We’ll check what language support is available for your lessons and confirm the arrangements before booking. A request is not a guarantee that every language is available." },
    { question: "Which languages are available for my lessons?", answer: "Lesson languages include English, Punjabi, Hindi, Urdu, Mandarin, Cantonese, Tagalog and French, subject to instructor availability. You can also request another language. Tell us your preferred language, location and times so we can confirm the arrangements before booking." },
    { question: "Can I ask for help understanding English driving terms?", answer: "Yes. Include that preference in your enquiry, along with any terms or explanations you would like help with. We’ll discuss how your lessons can support your learning goals." },
    { question: "Does sending a request reserve a lesson?", answer: "No. The form starts a conversation about your language preference and lessons. We’ll contact you to confirm available support, scheduling, lesson details and price before a booking is made." },
  ],
};
