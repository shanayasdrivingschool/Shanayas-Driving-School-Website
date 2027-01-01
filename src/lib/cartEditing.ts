import { getCartItemKey, sanitizeCartEntries, type CartEntry } from "@/lib/cart";
export function cartEditHref(href: string, entryKey: string, returnTo: "cart" | "checkout") {
  const url = new URL(href, "https://navigation.invalid");
  url.searchParams.set("editItem", entryKey);
  url.searchParams.set("returnTo", returnTo);
  return url.pathname + url.search + url.hash;
}
export function replaceCartEntry(entries: CartEntry[], entryKey: string, replacement: CartEntry): CartEntry[] | null {
  const original = entries.find(entry => getCartItemKey(entry.itemType, entry.productId, entry.locationId) === entryKey);
  const valid = sanitizeCartEntries([replacement])[0];
  if (!original || !valid || original.itemType !== valid.itemType || original.productId !== valid.productId) return null;
  const newKey = getCartItemKey(valid.itemType, valid.productId, valid.locationId);
  if (newKey !== entryKey && entries.some(entry => getCartItemKey(entry.itemType, entry.productId, entry.locationId) === newKey)) return null;
  return entries.map(entry => getCartItemKey(entry.itemType, entry.productId, entry.locationId) === entryKey ? valid : entry);
}
