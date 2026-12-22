import { languageLessonDetailFaqs } from "./languageLessonFacts";
import { lessonLanguages } from "./lessonLanguages";
import { vehiclePhotos } from "./vehiclePhotos";

const guide = "https://www.icbc.com/driver-licensing/driving-guides/Learn-to-Drive-Smart";
const practice = "https://www.icbc.com/driver-licensing/new-drivers/practice-knowledge-test";
const tests = "https://www.icbc.com/driver-licensing/visit-dl-office/Translation-service";
const translation = "https://www.icbc.com/about-icbc/contact-us/language-services";
type LanguageCopy = {
  description: string; intro: string; focusTitle: string; focus: string; preferences: string[];
  example: string; resourceTitle: string; resourceText: string;
  resources: { title: string; text: string; url: string }[];
  question: string; answer: string;
};
const copy: Record<string, LanguageCopy> = {
  english: {
    description: "English driving lessons in Victoria and Langford. Discuss your experience, learning preferences and lesson options with Shanaya’s before booking.",
    intro: "Learn in English, with room to ask questions. Tell us whether you are starting out, returning to driving or getting familiar with local roads.",
    focusTitle: "Clear English. Your own starting point.",
    focus: "Speaking English comfortably does not mean every driving term is familiar. You can ask to discuss a word, revisit an explanation or describe what you already know. If English is an additional language for you, tell us which parts of a conversation you find easiest to follow.",
    preferences: ["Your previous driving experience and the goal you want to discuss.", "Whether you prefer short explanations or time to talk through unfamiliar terms.", "Any other language you would like to ask about alongside English."],
    example: "I live in Victoria and would like lessons in English. I am returning after a break and want to discuss my starting point. Please confirm available times, lesson duration and the full price.",
    resourceTitle: "A clear place to start studying",
    resourceText: "Keep a note of terms you want explained. A study question gives you a useful starting point for a lesson conversation; it does not by itself show that you can perform a driving skill.",
    resources: [{ title: "Read the English driving guide", text: "Find the English edition of ICBC’s Learn to Drive Smart.", url: guide }, { title: "Try ICBC’s practice questions", text: "Use the official practice tool for study, separate from a test booking.", url: practice }],
    question: "Can I ask for plain-English explanations?", answer: "Yes. Include that preference in your enquiry and mention any driving terms you find unfamiliar. We’ll discuss your goals and the available lesson arrangements before booking.",
  },
  punjabi: {
    description: "Ask about Punjabi driving lessons in Victoria and Langford. Share your language preferences, explore study resources and confirm availability before booking.",
    intro: "Ask your lesson questions in Punjabi. Share your experience and preferred times, and we’ll confirm the language arrangement before you book.",
    focusTitle: "Punjabi conversation. Clear learning preferences.",
    focus: "Tell us whether you prefer spoken Punjabi explanations, a discussion of English driving words, or a mix. If written resources matter to you, mention which script you read. The Gurmukhi label on this page does not assume that every Punjabi-speaking learner uses the same written materials.",
    preferences: ["Whether you want explanations and questions in Punjabi throughout the lesson discussion.", "Any English driving terms you would like explained alongside Punjabi.", "Your preferred written script if you want to discuss study resources."],
    example: "I live in Langford and would prefer Punjabi explanations. I would also like to understand English driving vocabulary. Can you confirm suitable lesson times and the total cost before I book?",
    resourceTitle: "Punjabi study resources to explore",
    resourceText: "Choose material that you can read comfortably. Bring questions about a term or an example to your learning discussion rather than assuming that a translated word explains the whole situation.",
    resources: [{ title: "Find ICBC’s Punjabi guide", text: "The official guide page includes a Punjabi download.", url: guide }, { title: "Explore Punjabi practice questions", text: "ICBC lists Punjabi among its practice-test language options.", url: practice }],
    question: "Do I need to read Gurmukhi to ask about Punjabi lessons?", answer: "No. Tell us your spoken language preference and, if relevant, which script you read. We’ll discuss what can be arranged rather than assuming a particular reading preference from your language request.",
  },
  hindi: {
    description: "Enquire about Hindi driving lessons in Victoria and Langford. Discuss English driving terms, lesson preferences and available appointments before booking.",
    intro: "Make room for your questions in Hindi. Tell us what you want to learn and whether you would like English driving terms explained alongside Hindi.",
    focusTitle: "Ask for Hindi, in your own words.",
    focus: "You do not need to choose another language simply because a study resource happens to be available in it. Tell us that you prefer Hindi and explain what you would like help discussing. You can type your enquiry in Devanagari or use the English language name.",
    preferences: ["Whether you prefer Hindi explanations or a mix of Hindi and English.", "The driving vocabulary or lesson questions you want to discuss.", "Your experience, neighbourhood and the times that would suit you."],
    example: "I would like Hindi driving lessons in Victoria. I can read some English but want to discuss unfamiliar driving terms in Hindi. Please confirm language availability and lesson options.",
    resourceTitle: "Keep lessons and official test options separate",
    resourceText: "A Hindi lesson request does not arrange an ICBC test in Hindi. Check the official options directly and explain the service you need before making a test booking.",
    resources: [{ title: "Check ICBC’s test-language options", text: "Hindi is not on ICBC’s standard knowledge-test language list. Ask ICBC about permitted arrangements.", url: tests }, { title: "Choose an official study resource", text: "Check the guide’s language options rather than assuming a Hindi edition is available.", url: guide }],
    question: "Can I write my language request in Hindi?", answer: "Yes. The enquiry accepts Hindi script. You can also type Hindi in English. Include a phone number so we can discuss availability and the next step before a lesson is booked.",
  },
  urdu: {
    description: "Request Urdu driving lessons in Victoria and Langford. Share your language and learning preferences with Shanaya’s and confirm arrangements before booking.",
    intro: "Discuss your driving lesson questions in Urdu. Start with your experience, the explanations you want help with and the times that work for you.",
    focusTitle: "Urdu questions. A conversation before booking.",
    focus: "You can type an Urdu language request from right to left in the form, or write Urdu in English. Mention whether you would like spoken explanations in Urdu, help discussing English terms, or both. A spoken language preference does not establish a document-translation arrangement.",
    preferences: ["Whether Urdu or a mix of Urdu and English would suit your lesson discussion.", "Any unfamiliar terms you want to ask about before choosing lessons.", "Your location and availability, so the team can discuss a specific arrangement."],
    example: "I live in Langford and would like Urdu explanations during driving lessons. I have driven before and want to discuss local lesson options. Please confirm availability, duration and price.",
    resourceTitle: "Two different kinds of language help",
    resourceText: "Ask the school about lessons. If you need an official test arrangement or a translation of your driving record, ask ICBC what its service requires. Offering Urdu lessons does not make the school an approved document translator.",
    resources: [{ title: "Check official test-language arrangements", text: "Urdu is not on ICBC’s standard knowledge-test language list. Confirm your options with ICBC.", url: tests }, { title: "Read ICBC’s document-translation guidance", text: "Use the official requirements before paying for a translation.", url: translation }],
    question: "Will the enquiry form accept Urdu text?", answer: "Yes. The language and learning-preference fields accept Urdu text, including right-to-left writing. Your request starts a conversation; it does not reserve a lesson or an interpreter.",
  },
  mandarin: {
    description: "Mandarin information for driving lesson enquiries in Victoria and Langford. No Mandarin-speaking instructor; ask about AI-assisted communication.",
    intro: "We do not currently have a Mandarin-speaking instructor. Our instructors teach in English, Hindi, Punjabi and Urdu. This page helps you understand the available service before making an enquiry.",
    focusTitle: "Mandarin information. Clear expectations.",
    focus: "Reading this page in Mandarin does not mean your instructor speaks Mandarin. You can ask whether AI-assisted communication could help with your enquiry. AI translation can make mistakes and does not provide a fluent instructor. Discuss the method and its limits before booking or payment.",
    preferences: ["Whether you can communicate directly in one of our four instructor-spoken languages.", "What you need help understanding and whether AI-assisted communication would meet that need.", "Ask how communication would work before agreeing to any lesson."],
    example: "I prefer Mandarin and understand you do not have a Mandarin-speaking instructor. Can we discuss your actual communication options and their limitations before I decide whether to book?",
    resourceTitle: "Read the labels on Chinese study resources",
    resourceText: "Choose materials by the writing system you use, then discuss any unfamiliar terms. The label on a written resource does not confirm the language of a private lesson or the arrangements for an official test.",
    resources: [{ title: "Find the Simplified Chinese guide", text: "ICBC’s guide page includes a Simplified Chinese download.", url: guide }, { title: "Compare practice-test reading options", text: "ICBC labels its written practice choices Simplified and Traditional Chinese.", url: practice }],
    question: "Do you have a Mandarin-speaking instructor?", answer: "No. Our instructors teach in English, Hindi, Punjabi and Urdu. The Mandarin page is translated information. Ask about possible AI-assisted communication before booking; it is not a promise of Mandarin instruction.",
  },
  cantonese: {
    description: "Cantonese information for driving lesson enquiries in Victoria and Langford. No Cantonese-speaking instructor; ask about AI-assisted communication.",
    intro: "We do not currently have a Cantonese-speaking instructor. Our instructors teach in English, Hindi, Punjabi and Urdu. This page helps you understand the available service before making an enquiry.",
    focusTitle: "Cantonese information. Clear expectations.",
    focus: "Reading this page in Cantonese does not mean your instructor speaks Cantonese. You can ask whether AI-assisted communication could help with your enquiry. AI translation can make mistakes and does not provide a fluent instructor. Discuss the method and its limits before booking or payment.",
    preferences: ["Whether you can communicate directly in one of our four instructor-spoken languages.", "What you need help understanding and whether AI-assisted communication would meet that need.", "Ask how communication would work before agreeing to any lesson."],
    example: "I prefer Cantonese and understand you do not have a Cantonese-speaking instructor. Can we discuss your actual communication options and their limitations before I decide whether to book?",
    resourceTitle: "Written practice and spoken lessons",
    resourceText: "Traditional Chinese is a written-resource label, not confirmation of Cantonese instruction. Choose study materials you can read and ask separately about spoken lesson and test arrangements.",
    resources: [{ title: "Explore the written practice-test options", text: "ICBC offers Simplified and Traditional Chinese choices in its practice tool.", url: practice }, { title: "Confirm official test-language options", text: "Check ICBC’s own information for the test you intend to take.", url: tests }],
    question: "Do you have a Cantonese-speaking instructor?", answer: "No. Our instructors teach in English, Hindi, Punjabi and Urdu. The Cantonese page is translated information. Ask about possible AI-assisted communication before booking; it is not a promise of Cantonese instruction.",
  },
  tagalog: {
    description: "Tagalog information for driving lesson enquiries in Victoria and Langford. No Tagalog-speaking instructor; ask about AI-assisted communication.",
    intro: "We do not currently have a Tagalog-speaking instructor. Our instructors teach in English, Hindi, Punjabi and Urdu. This page helps you understand the available service before making an enquiry.",
    focusTitle: "Tagalog information. Clear expectations.",
    focus: "Reading this page in Tagalog does not mean your instructor speaks Tagalog. You can ask whether AI-assisted communication could help with your enquiry. AI translation can make mistakes and does not provide a fluent instructor. Discuss the method and its limits before booking or payment.",
    preferences: ["Whether you can communicate directly in one of our four instructor-spoken languages.", "What you need help understanding and whether AI-assisted communication would meet that need.", "Ask how communication would work before agreeing to any lesson."],
    example: "I prefer Tagalog and understand you do not have a Tagalog-speaking instructor. Can we discuss your actual communication options and their limitations before I decide whether to book?",
    resourceTitle: "Plan study and test questions separately",
    resourceText: "Keep a list of terms you would like to discuss during lesson planning. If you also need language help for an ICBC service, ask ICBC about that specific service instead of assuming the school’s arrangement carries over.",
    resources: [{ title: "Check ICBC’s knowledge-test languages", text: "Tagalog is not on ICBC’s standard knowledge-test language list. Ask ICBC about the options for your situation.", url: tests }, { title: "Browse official study materials", text: "Select an available reading language that suits you and note questions to discuss.", url: guide }],
    question: "Do you have a Tagalog-speaking instructor?", answer: "No. Our instructors teach in English, Hindi, Punjabi and Urdu. The Tagalog page is translated information. Ask about possible AI-assisted communication before booking; it is not a promise of Tagalog instruction.",
  },
  french: {
    description: "French information for driving lesson enquiries in Victoria and Langford. No French-speaking instructor; ask about AI-assisted communication.",
    intro: "We do not currently have a French-speaking instructor. Our instructors teach in English, Hindi, Punjabi and Urdu. This page helps you understand the available service before making an enquiry.",
    focusTitle: "French information. Clear expectations.",
    focus: "Reading this page in French does not mean your instructor speaks French. You can ask whether AI-assisted communication could help with your enquiry. AI translation can make mistakes and does not provide a fluent instructor. Discuss the method and its limits before booking or payment.",
    preferences: ["Whether you can communicate directly in one of our four instructor-spoken languages.", "What you need help understanding and whether AI-assisted communication would meet that need.", "Ask how communication would work before agreeing to any lesson."],
    example: "I prefer French and understand you do not have a French-speaking instructor. Can we discuss your actual communication options and their limitations before I decide whether to book?",
    resourceTitle: "Official resources with French options",
    resourceText: "Use the resource language that helps you study, and keep questions for your lesson discussion. Study-language options and private lesson availability are confirmed through different providers.",
    resources: [{ title: "Find the French driving guide", text: "ICBC’s Learn to Drive Smart page includes a French download.", url: guide }, { title: "Explore French practice questions", text: "French is listed in ICBC’s practice knowledge-test options.", url: practice }],
    question: "Do you have a French-speaking instructor?", answer: "No. Our instructors teach in English, Hindi, Punjabi and Urdu. The French page is translated information. Ask about possible AI-assisted communication before booking; it is not a promise of French instruction.",
  },
};

export const languageLessonPages = lessonLanguages.map(language => {
  const details = copy[language.slug];
  return {
    ...language, ...details,
    title: language.instructorSpoken ? `${language.name} Driving Lessons | Victoria & Langford` : `${language.name} Information | Language Support Enquiries`,
    image: vehiclePhotos[1].src,
    breadcrumbs: [{ name: "Home", path: "/" }, { name: "Multilingual lessons", path: "/multilingual-driving-lessons/" }, { name: language.instructorSpoken ? `${language.name} lessons` : `${language.name} information`, path: language.path }],
    faqs: [
      ...languageLessonDetailFaqs,
      { question: `Does Shanaya’s offer ${language.name} driving lessons?`, answer: language.instructorSpoken ? `Yes. Our instructors speak ${language.name}. Confirm the instructor, time and lesson details before booking.` : `No. We do not currently have a ${language.name}-speaking instructor. This is an information page. Ask whether AI-assisted communication could meet your needs before booking.` },
      { question: details.question, answer: details.answer },
      { question: "Does this enquiry reserve a lesson?", answer: "No. Sending the form asks our team to contact you about your preferences. We’ll confirm available support, lesson details, the meeting point and price before a booking is made." },
    ],
  };
});
export type LanguageLessonPage = typeof languageLessonPages[number];
