import { useEffect, useRef, useState } from "react";

const languages = [
  { name: "English", native: "English", code: "en" },
  { name: "Hindi", native: "हिन्दी", code: "hi" },
  { name: "Urdu", native: "اردو", code: "ur" },
  { name: "Punjabi", native: "ਪੰਜਾਬੀ", code: "pa" },
];

export default function LanguageRotator() {
  const root = useRef<HTMLDivElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setEnhanced(true);
    const syncVisibility = () => setVisible(!document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", syncVisibility); };
  }, []);

  return <div ref={root} className="language-rotator" role="group" aria-label="Lesson languages" data-enhanced={enhanced} data-running={onScreen && visible && !paused}>
    <div>
      <p className="language-rotator-label">Lessons in</p>
      <p className="sr-only">English, Hindi, Urdu and Punjabi.</p>
      <div className="language-rotator-display" aria-hidden="true">
        <div className="language-rotator-static">{languages.map(language => <span key={language.code} lang={language.code} dir={language.code === "ur" ? "rtl" : undefined}>{language.native}</span>)}</div>
        <div className="language-rotator-stage">{languages.map((language, index) => <span key={language.code} className="language-rotator-word" style={{ animationDelay: `${index === 0 ? 0 : (index - languages.length) * 3}s` }}>
          <span className="language-rotator-native" lang={language.code} dir={language.code === "ur" ? "rtl" : undefined}>{language.native}</span>
          {language.code !== "en" && <span className="language-rotator-translation">{language.name}</span>}
        </span>)}</div>
      </div>
    </div>
    {enhanced && <button type="button" className="language-rotator-control" onClick={() => setPaused(value => !value)} aria-label={paused ? "Resume language rotation" : "Pause language rotation"}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{paused ? <path d="m8 4 12 8-12 8V4Z" /> : <><path d="M6 4h4v16H6z" /><path d="M14 4h4v16h-4z" /></>}</svg>
    </button>}
  </div>;
}
