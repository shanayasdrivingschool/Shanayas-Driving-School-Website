export const lessonLanguages = [
  { slug: "english", name: "English", native: "English", code: "en" },
  { slug: "punjabi", name: "Punjabi", native: "ਪੰਜਾਬੀ", code: "pa" },
  { slug: "hindi", name: "Hindi", native: "हिन्दी", code: "hi" },
  { slug: "urdu", name: "Urdu", native: "اردو", code: "ur" },
  { slug: "mandarin", name: "Mandarin", native: "普通话", code: "zh-Hans" },
  { slug: "cantonese", name: "Cantonese", native: "廣東話", code: "yue" },
  { slug: "tagalog", name: "Tagalog", native: "Tagalog", code: "tl" },
  { slug: "french", name: "French", native: "Français", code: "fr" },
].map(language => ({ ...language, path: `/multilingual-driving-lessons/${language.slug}/` }));
