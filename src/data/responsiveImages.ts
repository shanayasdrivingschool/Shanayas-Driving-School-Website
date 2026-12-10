import manifest from "./responsiveImageManifest.json";

type ResponsiveImage = { width: number; height: number; srcSet: string };
export const getResponsiveImage = (src: string): ResponsiveImage | undefined =>
  Object.prototype.hasOwnProperty.call(manifest, src) ? manifest[src as keyof typeof manifest] : undefined;

export const HERO_MASCOT_SRC = "/logos/hero-main.webp";
export const HERO_MASCOT_SIZES = "(min-width: 1024px) 320px, (min-width: 640px) 240px, 180px";
export const heroMascot = getResponsiveImage(HERO_MASCOT_SRC)!;
export const COURSE_IMAGE_SIZES = "(min-width: 1152px) 352px, (min-width: 1024px) calc((100vw - 96px) / 3), (min-width: 640px) calc((100vw - 68px) / 2), calc(100vw - 32px)";
