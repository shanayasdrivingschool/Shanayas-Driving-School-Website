declare global {
  interface Window {
    sdsMarketing?: {
      schedule: (load: () => void) => void;
      afterPaint: () => void;
    };
  }
}

export const deferMarketingScript = (load: () => void) => {
  if (window.sdsMarketing) window.sdsMarketing.schedule(load);
  else load();
};

export const markMarketingPageReady = () => window.sdsMarketing?.afterPaint();
