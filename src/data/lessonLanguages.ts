export const lessonLanguages = [
  { slug: "english", name: "English", native: "English", code: "en" },
  { slug: "punjabi", name: "Punjabi", native: "ਪੰਜਾਬੀ", code: "pa" },
  { slug: "hindi", name: "Hindi", native: "हिन्दी", code: "hi" },
  { slug: "urdu", name: "Urdu", native: "اردو", code: "ur" },
  { slug: "mandarin", name: "Mandarin", native: "普通话", code: "zh-Hans" },
  { slug: "cantonese", name: "Cantonese", native: "廣東話", code: "yue" },
  { slug: "tagalog", name: "Tagalog", native: "Tagalog", code: "tl" },
  { slug: "french", name: "French", native: "Français", code: "fr" },
  { slug: "arabic", name: "Arabic", native: "العربية", code: "ar" },
  { slug: "spanish", name: "Spanish", native: "Español", code: "es" },
  { slug: "korean", name: "Korean", native: "한국어", code: "ko" },
  { slug: "farsi", name: "Farsi", native: "فارسی", code: "fa" },
].map(language => {
  const path = `/multilingual-driving-lessons/${language.slug}/`;
  const locale = language.code === "yue" ? "zh-Hant" : language.code;
  return { ...language, direction: ["ur", "ar", "fa"].includes(language.code) ? "rtl" as const : "ltr" as const, instructorSpoken: ["en", "hi", "pa", "ur"].includes(language.code), path, locale, nativePath: language.code === "en" ? path : `${path}${locale.toLowerCase()}/` };
});

export const languageAlternates = (language: typeof lessonLanguages[number]) => language.code === "en"
  ? [{ lang: "en", path: language.path }, { lang: "x-default", path: language.path }]
  : [{ lang: "en", path: language.path }, { lang: language.locale, path: language.nativePath }, { lang: "x-default", path: language.path }];

export const instructorLanguages = lessonLanguages.filter(language => language.instructorSpoken);
export const languageAvailabilityNotice = "Our instructors teach in English, Hindi, Punjabi and Urdu. We do not currently have instructors who speak the other languages featured on this site. Ask before booking whether AI-assisted communication could meet your needs; it is not instruction from a speaker of those languages.";
