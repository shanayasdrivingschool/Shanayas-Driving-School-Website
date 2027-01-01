import { useSyncExternalStore } from "react";
type Trail = { path: string; crumbs: { name: string; path: string }[] };
let trail: Trail = { path: "", crumbs: [] };
const listeners = new Set<() => void>();
export function publishBreadcrumbs(next: Trail) { trail = next; listeners.forEach(fn => fn()); }
export const useBreadcrumbs = () => useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => trail, () => trail);
