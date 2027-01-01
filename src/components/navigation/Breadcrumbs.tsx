import { useLocation } from "react-router-dom";
import { useBreadcrumbs } from "@/lib/breadcrumbStore";
import { NavigationLink } from "./NavigationLink";
export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const trail = useBreadcrumbs();
  if (pathname.replace(/\/$/, "") !== trail.path.replace(/\/$/, "") || !trail.crumbs.length) return null;
  return <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-6xl px-4 py-4 text-sm text-slate-700 sm:px-6"><ol className="flex flex-wrap items-center gap-x-2 gap-y-1">{trail.crumbs.map((crumb, i) => <li key={`${crumb.path}-${i}`} className="flex min-w-0 items-center gap-2">{i > 0 && <span aria-hidden="true">/</span>}{i === trail.crumbs.length - 1 ? <span aria-current="page">{crumb.name}</span> : <NavigationLink preserveContext={false} to={crumb.path} className="inline-flex min-h-11 items-center font-semibold text-[#1d52a1] underline underline-offset-4">{crumb.name}</NavigationLink>}</li>)}</ol></nav>;
}
