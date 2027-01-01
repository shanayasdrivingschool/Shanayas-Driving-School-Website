import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();
  const previousPath = useRef<string>();

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (!hash) { if (changedPage) window.scrollTo(0, 0); return; }
    let id: string;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    let frame = 0;
    let settled = false;
    const jump = () => {
      const target = document.getElementById(id);
      if (!target || settled || frame) return;
      // Lazy routes mount after the location changes. Wait for their layout too.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (!target.isConnected) return;
          settled = true;
          observer.disconnect();
          const headerHeight = document.querySelector<HTMLElement>("[data-site-header]")?.getBoundingClientRect().height ?? 0;
          const margin = Math.max(112, headerHeight + 12, parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
          window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin), behavior: "auto" });
          const focus = target.matches("h1,h2,h3,input,select,textarea,button,a") ? target : target.querySelector<HTMLElement>("h1,h2,h3,input,select,textarea,button,a") ?? target;
          if (!focus.matches("input,select,textarea,button,a,[tabindex]")) focus.setAttribute("tabindex", "-1");
          focus.focus({ preventScroll: true });
        });
      });
    };
    const observer = new MutationObserver(jump);
    observer.observe(document.body, { childList: true, subtree: true });
    jump();
    const timeout = window.setTimeout(() => observer.disconnect(), 10000);
    return () => { observer.disconnect(); clearTimeout(timeout); cancelAnimationFrame(frame); };
  }, [pathname, hash, key]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      const previousScrollRestoration = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";

      return () => {
        window.history.scrollRestoration = previousScrollRestoration;
      };
    }
  }, []);

  return null;
};

export default ScrollToTop;
