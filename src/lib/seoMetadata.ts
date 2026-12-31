export const SITE_ORIGIN = "https://www.shanayasdrivingschool.com";

export const isValidCanonicalOverride = (value: string) => {
  if (!value.trim()) return true;
  if (/\s|[<>"\\]/.test(value)) return false;
  if (!value.startsWith("/blog/") && !/^https:\/\//i.test(value)) return false;
  try {
    const url = new URL(value, SITE_ORIGIN);
    return url.protocol === "https:" && !!url.hostname && !url.username && !url.password && !url.hash;
  } catch { return false; }
};
