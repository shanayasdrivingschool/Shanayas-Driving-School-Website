import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { deferMarketingScript, markMarketingPageReady } from "@/lib/marketingTiming";
import { captureLeadAttribution } from "@/lib/leadAttribution";

type GtagCommand = (...args: unknown[]) => void;
type FacebookPixelCommand = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  loaded?: boolean;
  queue?: unknown[][];
  version?: string;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagCommand;
    fbq?: FacebookPixelCommand;
    _fbq?: FacebookPixelCommand;
  }
}

const gaMeasurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? "").trim();
const metaPixelId = (import.meta.env.VITE_META_PIXEL_ID ?? "").trim();

const appendScript = (id: string, src: string) => {
  if (document.getElementById(id)) {
    return;
  }

  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
};

const installGoogleAnalytics = () => {
  if (!gaMeasurementId) {
    return;
  }

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = window.gtag ?? ((...args: unknown[]) => window.dataLayer?.push(args));
  window.gtag("js", new Date());
  window.gtag("config", gaMeasurementId);

  deferMarketingScript(() => appendScript(
    "google-analytics-gtag",
    `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`,
  ));
};

const installMetaPixel = () => {
  if (!metaPixelId || window.fbq) {
    return;
  }

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
      return;
    }

    fbq.queue?.push(args);
  }) as FacebookPixelCommand;

  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";

  window.fbq = fbq;
  window._fbq = fbq;
  window.fbq("init", metaPixelId);
  window.fbq("track", "PageView");

  deferMarketingScript(() => appendScript("meta-pixel", "https://connect.facebook.net/en_US/fbevents.js"));
};

const MarketingScripts = () => {
  const location = useLocation();
  const isPrivateWorkspace = new URLSearchParams(location.search).get('seo_capture') === '1' || /^\/(?:admin|seo|giftcard)(?:\/|$)/.test(location.pathname);

  useEffect(() => {
    if (isPrivateWorkspace) return;
    installGoogleAnalytics();
    installMetaPixel();
  }, [isPrivateWorkspace]);

  useEffect(() => {
    if (!isPrivateWorkspace) captureLeadAttribution();
  }, [isPrivateWorkspace, location.pathname, location.search]);

  return null;
};

// Inside the route Suspense boundary: a lazy page must commit before this runs.
export const MarketingPageReady = () => {
  const { pathname } = useLocation();
  useEffect(() => { markMarketingPageReady(); }, [pathname]);
  return null;
};

export default MarketingScripts;
