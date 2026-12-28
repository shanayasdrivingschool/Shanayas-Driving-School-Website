import type { PaidLeadAttribution } from "@/lib/leadService";
const ATTRIBUTION_KEY = "shanayas_paid_landing_attribution";
const cleanAttributionValue = (value: string | null) => value?.trim().slice(0, 300) || undefined;

export const readPaidLandingAttribution = (landingPageId: string): PaidLeadAttribution => {
  if (typeof window === "undefined") return { landingPageId };

  let saved: PaidLeadAttribution = {};
  try {
    saved = JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_KEY) ?? "{}") as PaidLeadAttribution;
  } catch {
    saved = {};
  }

  const params = new URLSearchParams(window.location.search);
  const next: PaidLeadAttribution = {
    ...saved,
    landingPageId,
    campaign: cleanAttributionValue(params.get("campaign")) ?? saved.campaign,
    adGroup: cleanAttributionValue(params.get("adgroup")) ?? saved.adGroup,
    gclid: cleanAttributionValue(params.get("gclid")) ?? saved.gclid,
    utmSource: cleanAttributionValue(params.get("utm_source")) ?? saved.utmSource,
    utmMedium: cleanAttributionValue(params.get("utm_medium")) ?? saved.utmMedium,
    utmCampaign: cleanAttributionValue(params.get("utm_campaign")) ?? saved.utmCampaign,
    utmContent: cleanAttributionValue(params.get("utm_content")) ?? saved.utmContent,
    utmTerm: cleanAttributionValue(params.get("utm_term")) ?? saved.utmTerm,
  };

  try {
    window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
  } catch {
    // The lead can still be submitted when storage is disabled.
  }

  return next;
};

