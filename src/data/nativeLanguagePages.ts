import translations from "./nativeLanguageCopy.json";
import { lessonLanguages, languageAlternates } from "./lessonLanguages";
import { vehiclePhotos } from "./vehiclePhotos";
import type { LanguageFormCopy } from "./languageFormCopy";

const sources: Record<string, string> = {
  guide: "https://www.icbc.com/driver-licensing/driving-guides/Learn-to-Drive-Smart",
  practice: "https://www.icbc.com/driver-licensing/new-drivers/practice-knowledge-test",
  tests: "https://www.icbc.com/driver-licensing/visit-dl-office/Translation-service",
  translation: "https://www.icbc.com/about-icbc/contact-us/language-services",
};
export const nativeLanguagePages = lessonLanguages.filter(language => language.code !== "en").map(language => {
  const copy = translations[language.locale as keyof typeof translations];
  const form: LanguageFormCopy = copy.form;
  return {
    ...copy, form, slug: language.slug, name: language.name, native: language.native,
    locale: language.locale, htmlLang: language.code === "yue" ? "yue-Hant" : language.code,
    direction: language.direction,
    ogLocale: ({ pa: "pa_IN", hi: "hi_IN", ur: "ur_PK", "zh-Hans": "zh_CN", "zh-Hant": "zh_HK", tl: "tl_PH", fr: "fr_CA", ar: "ar_AR", es: "es_ES", ko: "ko_KR", fa: "fa_IR" } as Record<string,string>)[language.locale],
    path: language.nativePath, englishPath: language.path, image: vehiclePhotos[1].src, imageAlt: copy.ui.photoAlt,
    alternates: languageAlternates(language),
    breadcrumbs: [{ name: copy.ui.home, path: "/" }, { name: copy.ui.hub, path: "/multilingual-driving-lessons/" }, { name: language.native, path: language.nativePath }],
    resources: copy.resources.map(resource => ({ ...resource, url: sources[resource.kind] })),
  };
});
export type NativeLanguagePage = typeof nativeLanguagePages[number];
