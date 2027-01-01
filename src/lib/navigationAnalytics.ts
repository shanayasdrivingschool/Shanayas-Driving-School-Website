/** Interaction events only. No form values, search terms, URL queries or conversion events. */
export function trackNavigation(action: string, placement: string, destination = "") {
  if (typeof window === "undefined") return;
  const path = destination.startsWith("/") && !destination.startsWith("//") ? destination.split(/[?#]/)[0] : destination.startsWith("tel:") ? "phone" : destination.includes("wa.me/") ? "message" : "";
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: "navigation_interaction", navigation_action: action, navigation_placement: placement, destination_path: path });
}
