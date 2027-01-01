import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { areaFromPath, isNavigationArea, readNavigationChoice, rememberNavigationArea, rememberNavigationLanguage } from "@/lib/navigationState";
export default function NavigationState() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const queryArea = new URLSearchParams(search).get("location");
    if (isNavigationArea(queryArea)) rememberNavigationArea(queryArea, true);
    else { const area = areaFromPath(pathname); if (area) rememberNavigationArea(area, false); }
    if (/^\/multilingual-driving-lessons\/[a-z-]+(?:\/[a-z-]+)?\/?$/.test(pathname)) rememberNavigationLanguage(pathname.replace(/\/?$/, "/"));
  }, [pathname, search]);
  return null;
}
