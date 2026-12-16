export const homeSeo = {
  title: "Driving Lessons in Victoria & Langford, BC",
  description: "Class 5 and 7 driving lessons in Victoria and Langford. Explore beginner lessons, road-test preparation and knowledge-test support. Enquire today.",
};

export const buildHomePageSchema = () => {
  const origin = "https://www.shanayasdrivingschool.com/";
  const publisher = { "@id": `${origin}#organization` };
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${origin}#website`, url: origin, name: "Shanaya's Driving School", inLanguage: "en-CA", publisher },
      { "@type": "WebPage", "@id": `${origin}#webpage`, url: origin, name: homeSeo.title, description: homeSeo.description, inLanguage: "en-CA", isPartOf: { "@id": `${origin}#website` }, about: publisher, publisher },
    ],
  };
};
