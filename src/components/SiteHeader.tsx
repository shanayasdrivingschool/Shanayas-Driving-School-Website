import { NavigationLink as Link } from "@/components/navigation/NavigationLink";
import { activeNavigationCategory, navigationItems as navItems, type NavigationItem as NavItem } from "@/data/navigation";
import { trackNavigation } from "@/lib/navigationAnalytics";
import "./navigation/navigation.css";
import { lazy, Suspense, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useCart } from "@/components/cart/CartProvider";

type SiteHeaderProps = {
  tone?: "light" | "dark" | "brand";
  className?: string;
};

const logoUrl = "/logos/Driving School Logo Vertical - white.png";
/* tone="dark" is the only tone that renders a white header bar, where the white
   logo is invisible. The mobile menu overlay stays dark in every tone, so it
   keeps the white one. */
const darkToneLogoUrl = "/logos/Driving School Logo Vertical.png";

type HeaderLayoutMode = "desktop" | "compact" | "compact-minimal";
const DESKTOP_HEADER_BREAKPOINT = 1100;
const dropdownId = (label: string) => `desktop-dropdown-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
const MobileSearch = lazy(() => import("./navigation/MobileSearch"));
const SiteSearchDialog = lazy(() => import("./navigation/SiteSearchDialog"));

/* Persist pill position across re-mounts so it can animate from previous location */
let _savedPill = { left: 0, width: 0, opacity: 0 };

const SiteHeader = ({ tone = "light", className = "" }: SiteHeaderProps) => {
  const { itemCount } = useCart();
  const location = useLocation();
  const isInvertedTone = tone !== "dark";
  const usesPersistentSolidHeader = tone === "dark" || tone === "brand";
  const textClass = isInvertedTone ? "text-white" : "text-slate-900";
  const callNowLabelClass = isInvertedTone ? "text-white/70" : "text-slate-500";
  const callNowNumberClass = isInvertedTone ? "text-white" : "text-slate-900";
  const desktopActionShellBaseClass =
    isInvertedTone
      ? "items-center rounded-full border border-white/15 bg-white/[0.04] p-1 backdrop-blur-sm shadow-[0_10px_24px_rgba(15,23,42,0.18)]"
      : "items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm";
  const desktopCartButtonBaseClass =
    isInvertedTone
      ? "relative h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white backdrop-blur-sm transition-colors hover:bg-white/10"
      : "relative h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-sm transition-colors hover:bg-slate-50";
  const mobileActionButtonClass =
    "relative h-11 w-11 items-center justify-center rounded-full border border-white/45 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20";
  const compactBookingButtonClass =
    "shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#E6242A] px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#C41E23] sm:px-6 sm:text-sm";
  const currentPath = location.pathname;
  const currentHash = location.hash;
  const cartCountLabel = itemCount > 99 ? "99+" : itemCount.toString();
  const shouldShowCartCount = itemCount > 0;
  const [searchOpen, setSearchOpen] = useState(false);
  const mobilePanelRef = useRef<HTMLElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const getPathFromHref = (href: string) => href.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  const getHashFromHref = (href: string) => {
    const hashIndex = href.indexOf("#");
    return hashIndex >= 0 ? href.slice(hashIndex) : "";
  };
  const isPathActive = (matchPrefixes: string[]) =>
    matchPrefixes.some((prefix) => {
      if (prefix === "/") {
        return currentPath === "/";
      }

      return currentPath.replace(/\/$/, "") === prefix.replace(/\/$/, "") || currentPath.startsWith(`${prefix.replace(/\/$/, "")}/`);
    });
  const isLinkActive = (item: NavItem) => {
    if (!item.href) {
      return false;
    }

    const href = item.href;
    const hrefPath = getPathFromHref(href);
    const hrefHash = getHashFromHref(href);

    if (hrefHash) {
      return currentPath === hrefPath && currentHash === hrefHash;
    }

    return isPathActive(item.activePrefixes?.length ? item.activePrefixes : [hrefPath]);
  };
  const isItemActive = (item: NavItem): boolean => {
    if (item.href) {
      return isLinkActive(item);
    }

    return item.children?.some((child) => isItemActive(child)) ?? false;
  };
  const getNavItemKey = (item: NavItem, parentKey = "") => (parentKey ? `${parentKey}/${item.label}` : item.label);

  const navRef = useRef<HTMLElement>(null);
  const headerRowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const desktopNavMeasureRef = useRef<HTMLElement>(null);
  const desktopActionsMeasureRef = useRef<HTMLDivElement>(null);
  const compactActionsMeasureRef = useRef<HTMLDivElement>(null);
  const minimalActionsMeasureRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | HTMLButtonElement | null)[]>([]);
  const lastScrollY = useRef(0);
  const scrollFrameRef = useRef<number | null>(null);
  const [pill, setPill] = useState(_savedPill);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [useSolidHeader, setUseSolidHeader] = useState(usesPersistentSolidHeader);
  const hasInitRef = useRef(false);
  const [hoverDropdownLabel, setHoverDropdownLabel] = useState<string | null>(null);
  const [pinnedDropdownLabel, setPinnedDropdownLabel] = useState<string | null>(null);
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDropdownState, setMobileDropdownState] = useState<Record<string, boolean>>({});
  const [headerLayoutMode, setHeaderLayoutMode] = useState<HeaderLayoutMode>("compact-minimal");
  const openDropdownLabel = pinnedDropdownLabel ?? hoverDropdownLabel;

  const activeIndex = navItems.findIndex((item) => item.label === activeNavigationCategory(currentPath, currentHash));
  const showDesktopNav = headerLayoutMode === "desktop";
  const showCompactBookingCta = !showDesktopNav && headerLayoutMode === "compact";

  const closeDesktopDropdowns = () => {
    setHoverDropdownLabel(null);
    setPinnedDropdownLabel(null);
  };



  useEffect(() => {
    if (!showDesktopNav) {
      setPill((prev) => ({ ...prev, opacity: 0 }));
      _savedPill = { ..._savedPill, opacity: 0 };
      return;
    }

    const el = linkRefs.current[activeIndex];
    const nav = navRef.current;
    if (!el || !nav) {
      setPill((prev) => ({ ...prev, opacity: 0 }));
      _savedPill = { ..._savedPill, opacity: 0 };
      return;
    }

    const measure = () => {
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const newPill = {
        left: elRect.left - navRect.left,
        width: elRect.width,
        opacity: 1,
      };

      if (!hasInitRef.current) {
        /* First render: skip transition, start at previous saved position then animate */
        hasInitRef.current = true;
        /* Force a layout read so the browser paints at the saved position first */
        requestAnimationFrame(() => {
          setPill(newPill);
          _savedPill = newPill;
        });
      } else {
        setPill(newPill);
        _savedPill = newPill;
      }
    };

    /* Small delay to let refs settle after mount */
    requestAnimationFrame(measure);
  }, [activeIndex, currentPath, showDesktopNav]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileDropdownState({});
    closeDesktopDropdowns();
  }, [currentPath, currentHash]);


  useEffect(() => {
    if (typeof window !== "undefined") {
      lastScrollY.current = window.scrollY;
    }
    setIsHeaderVisible(true);
    setUseSolidHeader(usesPersistentSolidHeader);
  }, [currentPath, usesPersistentSolidHeader]);

  useEffect(() => {
    closeDesktopDropdowns();


    if (showDesktopNav) {
      setMobileMenuOpen(false);
      setMobileDropdownState({});
    }
  }, [showDesktopNav]);

  useEffect(() => {
    if (!openDropdownLabel) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (navRef.current && !navRef.current.contains(target)) {
        closeDesktopDropdowns();
      }

    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      closeDesktopDropdowns();

      linkRefs.current[navItems.findIndex(item => item.label === openDropdownLabel)]?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [openDropdownLabel]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const panel = mobilePanelRef.current;
    const root = document.getElementById("root");
    const previousInert = root?.inert ?? false;
    if (root) root.inert = true;
    const first = panel?.querySelector<HTMLElement>('button, a[href], input');
    first?.focus();
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
      if (event.key !== "Tab" || !panel) return;
      const controls = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]')].filter(el => el.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const trigger = menuTriggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      if (root) root.inert = previousInert;
      trigger?.focus();
      window.removeEventListener("keydown", onEscape);
    };
  }, [mobileMenuOpen]);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    let frameId: number | null = null;

    const measureHeaderLayout = () => {
      const rowWidth = headerRowRef.current?.clientWidth ?? 0;
      const logoWidth = logoRef.current?.getBoundingClientRect().width ?? 0;
      const desktopNavWidth = desktopNavMeasureRef.current?.scrollWidth ?? 0;
      const desktopActionsWidth = desktopActionsMeasureRef.current?.scrollWidth ?? 0;
      const compactActionsWidth = compactActionsMeasureRef.current?.scrollWidth ?? 0;
      const minimalActionsWidth = minimalActionsMeasureRef.current?.scrollWidth ?? 0;

      if (!rowWidth || !logoWidth) return;

      const desktopRequiredWidth = logoWidth + desktopNavWidth + desktopActionsWidth + 40;
      const compactRequiredWidth = logoWidth + compactActionsWidth + 28;
      const minimalRequiredWidth = logoWidth + minimalActionsWidth + 16;

      let nextLayoutMode: HeaderLayoutMode = "compact-minimal";

      if (window.innerWidth >= DESKTOP_HEADER_BREAKPOINT && rowWidth >= desktopRequiredWidth) {
        nextLayoutMode = "desktop";
      } else if (rowWidth >= compactRequiredWidth) {
        nextLayoutMode = "compact";
      } else if (rowWidth >= minimalRequiredWidth) {
        nextLayoutMode = "compact-minimal";
      }

      setHeaderLayoutMode((previous) => (previous === nextLayoutMode ? previous : nextLayoutMode));
    };

    const scheduleMeasurement = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        measureHeaderLayout();
      });
    };

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            scheduleMeasurement();
          });

    [
      headerRowRef.current,
      logoRef.current,
      desktopNavMeasureRef.current,
      desktopActionsMeasureRef.current,
      compactActionsMeasureRef.current,
      minimalActionsMeasureRef.current,
    ].forEach((element) => {
      if (element && resizeObserver) {
        resizeObserver.observe(element);
      }
    });

    window.addEventListener("resize", scheduleMeasurement);
    scheduleMeasurement();

    void document.fonts?.ready.then(() => {
      scheduleMeasurement();
    });

    return () => {
      window.removeEventListener("resize", scheduleMeasurement);
      resizeObserver?.disconnect();

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [cartCountLabel, tone]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateHeaderState = () => {
      const currentScrollY = window.scrollY;
      const isNearTop = currentScrollY < 8;
      const isScrollingUp = currentScrollY < lastScrollY.current;
      let nextIsHeaderVisible = true;
      let nextUseSolidHeader = usesPersistentSolidHeader;

      if (mobileMenuOpen) {
        nextIsHeaderVisible = true;
        nextUseSolidHeader = true;
      } else if (isNearTop) {
        nextIsHeaderVisible = true;
        nextUseSolidHeader = usesPersistentSolidHeader;
      } else if (isScrollingUp) {
        nextIsHeaderVisible = true;
        nextUseSolidHeader = true;
      } else {
        nextIsHeaderVisible = true;
        nextUseSolidHeader = true;
      }

      setIsHeaderVisible((previous) => (previous === nextIsHeaderVisible ? previous : nextIsHeaderVisible));
      setUseSolidHeader((previous) => (previous === nextUseSolidHeader ? previous : nextUseSolidHeader));
      lastScrollY.current = currentScrollY;
    };

    const onScroll = () => {
      if (scrollFrameRef.current !== null) {
        return;
      }

      scrollFrameRef.current = window.requestAnimationFrame(() => {
        scrollFrameRef.current = null;
        updateHeaderState();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateHeaderState();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
      }
    };
  }, [mobileMenuOpen, usesPersistentSolidHeader]);

  const renderMobileNavItems = (items: NavItem[], parentKey = "", depth = 0): ReactNode =>
    items.map((item) => {
      const itemKey = getNavItemKey(item, parentKey);
      const paddingStyle = { paddingLeft: `${12 + depth * 16}px` };

      if (item.children?.length && depth > 0) return <div key={itemKey} className="py-2"><p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-white/50">{item.label}</p>{renderMobileNavItems(item.children, itemKey, 1)}</div>;
      if (item.children?.length) {
        const isMobileDropdownOpen = Boolean(mobileDropdownState[itemKey]);

        return (
          <div key={itemKey} className="space-y-1 py-1">
            <button
              type="button"
              onClick={() => { trackNavigation("category_click", "mobile_menu");
                setMobileDropdownState((prev) => ({
                  ...prev,
                  [itemKey]: !prev[itemKey],
                })); }
              }
              className="flex min-h-11 w-full items-center justify-between rounded-xl py-2.5 pr-3 text-left text-sm font-medium text-white/90 transition-colors hover:bg-white/10"
              style={paddingStyle}
              aria-expanded={isMobileDropdownOpen}
              aria-label={`Toggle ${item.label} menu`}
            >
              <span>{item.label}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isMobileDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`grid overflow-hidden transition-all duration-200 ${
                isMobileDropdownOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0 space-y-1">{isMobileDropdownOpen ? renderMobileNavItems(item.children, itemKey, depth + 1) : null}</div>
            </div>
          </div>
        );
      }

      const isActive = item.href ? isLinkActive(item) : false;
      const linkClass = `block min-h-11 rounded-xl py-2.5 pr-3 text-sm font-medium transition-colors ${
        isActive ? "bg-white text-[#1d52a1]" : "text-white/90 hover:bg-white/10"
      }`;

      return <Link key={itemKey} to={item.href!} placement="mobile_menu" aria-current={isActive ? "page" : undefined} onClick={() => { setMobileMenuOpen(false); setMobileDropdownState({}); }} className={linkClass} style={paddingStyle}>{item.label}</Link>;
    });

  const renderDesktopDropdownItems = (items: NavItem[], parentKey: string): ReactNode =>
    items.map(group => <div key={`${parentKey}-${group.label}`}><p className="px-3 pb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{group.label}</p><ul>{(group.children ?? [group]).map(item => <li key={item.href}><Link placement="desktop_menu" to={item.href!} aria-current={isLinkActive(item) ? "page" : undefined} onClick={closeDesktopDropdowns} className={`block min-h-11 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 ${isLinkActive(item) ? "bg-blue-50 text-[#1d52a1]" : "text-slate-700 hover:bg-blue-50 hover:text-[#1d52a1]"}`}><span>{item.label}</span>{item.description && <span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500">{item.description}</span>}</Link></li>)}</ul></div>);

  const mobileMenu = mobileMenuOpen ? (
    <div
      className={`fixed inset-0 z-[200] transition-all duration-300 ${
        showDesktopNav ? "hidden" : ""
      } ${
        mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        onClick={() => setMobileMenuOpen(false)}
        aria-label="Close mobile menu overlay"
      />
      <aside ref={mobilePanelRef} role="dialog" aria-modal="true" aria-label="Website navigation"
        className={`absolute right-0 top-0 h-full w-[86%] max-w-[320px] overflow-y-auto overscroll-contain bg-[#0f172a] px-6 pb-8 pt-6 shadow-2xl transition-transform duration-300 ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            onClick={() => {
              setMobileMenuOpen(false);
              setMobileDropdownState({});
            }}
            className="inline-block w-[96px]"
            aria-label="Go to home page"
          >
            <img src={logoUrl} alt="Shanaya's Driving School" decoding="async" className="w-full" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <Suspense fallback={<p>Loading search…</p>}><MobileSearch onSelect={() => setMobileMenuOpen(false)} /></Suspense>

        <nav aria-label="Mobile navigation" className="space-y-1">{renderMobileNavItems(navItems)}</nav>
        <div className="mt-6 space-y-2 border-t border-white/15 pt-5">
          {[["Contact Us", "/contact/"], ["Find My Course", "/course-quiz"], ["Request a Free Trial", "/free-trial/"], ["Book Now", "/courses/"], [`View Cart (${cartCountLabel})`, "/cart"]].map(([label, href]) => <Link key={href} to={href} placement="mobile_action" onClick={() => setMobileMenuOpen(false)} className={`flex min-h-11 w-full items-center justify-center rounded-full px-4 py-3 text-sm font-bold ${label === "Book Now" ? "bg-[#E6242A] text-white" : "border border-white/20 text-white hover:bg-white/10"}`}>{label}</Link>)}
        </div>
      </aside>
    </div>
  ) : null;

  const headerBar = (
    <header data-site-header
      className={`fixed inset-x-0 top-0 z-[110] transition-all duration-300 ${
        isHeaderVisible || mobileMenuOpen ? "translate-y-0" : "-translate-y-full"
      } ${
        useSolidHeader
          ? tone === "light"
            ? "bg-[#0f172a]/95 shadow-[0_8px_24px_rgba(0,0,0,0.3)] backdrop-blur-md"
            : tone === "brand"
              ? "bg-[#1d52a1]/95 shadow-[0_8px_24px_rgba(29,82,161,0.28)] backdrop-blur-md"
            : "bg-white/95 border-b border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-8">
        <div ref={headerRowRef} className="flex items-center justify-between gap-3 py-4 md:py-5">
          <Link
            ref={logoRef}
            to="/"
            className="w-[120px] shrink-0 md:w-[140px] lg:w-[160px]"
            aria-label="Go to home page"
          >
            <img
              src={isInvertedTone ? logoUrl : darkToneLogoUrl}
              alt="Shanaya's Driving School"
              decoding="async"
              className="w-full"
            />
          </Link>

          <nav
            ref={navRef}
            aria-label="Main navigation"
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) closeDesktopDropdowns(); }}
            className={`relative min-w-0 items-center gap-0.5 text-sm font-medium xl:gap-1 xl:text-sm ${textClass} ${
              showDesktopNav ? "flex" : "hidden"
            }`}
          >
            {/* Animated pill background */}
            <span
              className="pointer-events-none absolute rounded-full bg-white transition-all duration-300 ease-in-out"
              style={{
                left: pill.left,
                width: pill.width,
                height: "36px",
                top: "50%",
                transform: "translateY(-50%)",
                opacity: pill.opacity,
              }}
            />

            {navItems.map((item, index) => {
              const isActive = index === activeIndex;
              const linkClass = isActive
                ? "relative z-10 rounded-full px-2 py-3 text-[#E6242A] transition-colors duration-300"
                : `relative z-10 rounded-full px-2 py-3 transition-colors duration-300 ${textClass}`;

              if (item.children) {
                return (
                  <div
                    key={item.label}
                    className="static"
                    onMouseEnter={() => {
                      if (pinnedDropdownLabel) return;
                      if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
                      setHoverDropdownLabel(item.label);
                    }}
                    onMouseLeave={() => {
                      if (pinnedDropdownLabel) return;
                      dropdownTimeout.current = setTimeout(() => setHoverDropdownLabel(null), 150);
                    }}
                  >
                    <button
                      type="button"
                      ref={(el) => {
                        linkRefs.current[index] = el;
                      }}
                      className={`${linkClass} inline-flex items-center gap-1`}
                      onClick={() => {
                        trackNavigation("category_open", "desktop_header");

                        setHoverDropdownLabel(null);
                        setPinnedDropdownLabel((previous) => (previous === item.label ? null : item.label));
                      }}
                      aria-expanded={openDropdownLabel === item.label}
                      aria-haspopup="true"
                      onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); setPinnedDropdownLabel(item.label); requestAnimationFrame(() => document.getElementById(dropdownId(item.label))?.querySelector<HTMLAnchorElement>("a")?.focus()); } }}
                      aria-controls={dropdownId(item.label)}
                    >
                      {item.label}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          openDropdownLabel === item.label ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      id={dropdownId(item.label)}
                      className={`fixed left-1/2 top-full z-50 w-[min(920px,calc(100vw-2rem))] -translate-x-1/2 origin-top pt-2 transition-all duration-200 ease-out ${
                        openDropdownLabel === item.label
                          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                          : "hidden"
                      }`}
                    >
                      <div className="grid max-h-[calc(100dvh-160px)] grid-cols-3 gap-5 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-5 shadow-xl" onKeyDown={event => { if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return; const links = [...event.currentTarget.querySelectorAll<HTMLAnchorElement>("a")]; const index = links.indexOf(document.activeElement as HTMLAnchorElement); if (index < 0) return; event.preventDefault(); links[event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length]?.focus(); }}>
                        {renderDesktopDropdownItems(item.children, item.label)}
                      </div>
                    </div>
                  </div>
                );
              }

              return item.href!.includes("#") ? (
                <a
                  key={item.label}
                  href={item.href}
                  ref={(el) => {
                    linkRefs.current[index] = el;
                  }}
                  className={linkClass}
                  onClick={() => closeDesktopDropdowns()}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href!}
                  ref={(el) => {
                    linkRefs.current[index] = el;
                  }}
                  className={linkClass}
                  onClick={() => closeDesktopDropdowns()}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button type="button" aria-label="Search the website" onClick={() => setSearchOpen(true)} className={`${desktopCartButtonBaseClass} ${showDesktopNav ? "inline-flex" : "hidden"}`}><Search className="h-5 w-5" /></button>
            <Link
              placement="header_booking" to="/courses/"
              className={`${compactBookingButtonClass} ${showCompactBookingCta ? "inline-flex" : "hidden"}`}
            >
              Book Now
            </Link>
            <Link
              to="/cart"
              className={`${mobileActionButtonClass} ${showDesktopNav ? "hidden" : "inline-flex"}`}
              aria-label={`Open cart with ${itemCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              {shouldShowCartCount ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-[#E6242A] px-1.5 py-0.5 text-[10px] font-black text-white">
                  {cartCountLabel}
                </span>
              ) : null}
            </Link>
            <Link
              to="/cart"
              className={`${desktopCartButtonBaseClass} ${showDesktopNav ? "inline-flex" : "hidden"}`}
              aria-label={`Open cart with ${itemCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              {shouldShowCartCount ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-[#E6242A] px-1.5 py-0.5 text-[10px] font-black text-white">
                  {cartCountLabel}
                </span>
              ) : null}
            </Link>
            <Link to="/free-trial/" placement="header_free_trial" className={`min-h-11 items-center rounded-full border px-3 text-sm font-bold ${textClass} ${showDesktopNav ? "inline-flex" : "hidden"}`}>Free Trial</Link>
            <div className={`${desktopActionShellBaseClass} ${showDesktopNav ? "flex" : "hidden"}`}>
              <Link
                placement="header_booking" to="/courses/"
                className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#E6242A] px-5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#C41E23] xl:px-7 xl:text-sm"
              >
                Book Now
              </Link>
              <a
                href="tel:+12505423673" onClick={() => trackNavigation("phone_click", "header", "tel:+12505423673")}
                className="flex flex-col items-start px-4 pr-5"
                aria-label="Call now at 250-542-3673"
              >
                <span className={`text-[10px] font-bold uppercase leading-none tracking-[0.18em] ${callNowLabelClass}`}>
                  Call now
                </span>
                <span className={`whitespace-nowrap text-lg font-black leading-tight ${callNowNumberClass}`}>
                  250-542-3673
                </span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`${mobileActionButtonClass} ${showDesktopNav ? "hidden" : "inline-flex"}`}
              ref={menuTriggerRef}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-0">
          <nav
            ref={desktopNavMeasureRef}
            className={`absolute left-0 top-0 flex items-center gap-0.5 text-sm font-medium xl:gap-1 xl:text-sm ${textClass}`}
          >
            {navItems.map((item) =>
              item.children ? (
                <span key={item.label} className="inline-flex items-center gap-1 rounded-full px-2 py-3">
                  {item.label}
                  <ChevronDown className="h-4 w-4" />
                </span>
              ) : (
                <span key={item.label} className="rounded-full px-2 py-3">
                  {item.label}
                </span>
              ),
            )}
          </nav>

          <div ref={desktopActionsMeasureRef} className="absolute left-0 top-0 flex items-center gap-3 whitespace-nowrap">
            <span className={`${desktopCartButtonBaseClass} inline-flex`}><Search className="h-5 w-5" /></span><span className="inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-bold">Free Trial</span>
            <span className={`${desktopCartButtonBaseClass} inline-flex`}>
              <ShoppingCart className="h-5 w-5" />
            </span>
            <div className={`${desktopActionShellBaseClass} flex`}>
              <span className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#E6242A] px-5 py-2.5 text-[13px] font-bold text-white xl:px-7 xl:text-sm">
                Book Now
              </span>
              <span className="flex flex-col items-start px-4 pr-5">
                <span className={`text-[10px] font-bold uppercase leading-none tracking-[0.18em] ${callNowLabelClass}`}>
                  Call now
                </span>
                <span className={`whitespace-nowrap text-lg font-black leading-tight ${callNowNumberClass}`}>
                  250-542-3673
                </span>
              </span>
            </div>
          </div>

          <div ref={compactActionsMeasureRef} className="absolute left-0 top-0 flex items-center gap-3 whitespace-nowrap">
            <span className={`${compactBookingButtonClass} inline-flex`}>Book Now</span>
            <span className={`${mobileActionButtonClass} inline-flex`}>
              <ShoppingCart className="h-5 w-5" />
              {shouldShowCartCount ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-[#E6242A] px-1.5 py-0.5 text-[10px] font-black text-white">
                  {cartCountLabel}
                </span>
              ) : null}
            </span>
            <span className={`${mobileActionButtonClass} inline-flex`}>
              <Menu className="h-5 w-5" />
            </span>
          </div>

          <div ref={minimalActionsMeasureRef} className="absolute left-0 top-0 flex items-center gap-3 whitespace-nowrap">
            <span className={`${mobileActionButtonClass} inline-flex`}>
              <ShoppingCart className="h-5 w-5" />
              {shouldShowCartCount ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-[1.2rem] items-center justify-center rounded-full bg-[#E6242A] px-1.5 py-0.5 text-[10px] font-black text-white">
                  {cartCountLabel}
                </span>
              ) : null}
            </span>
            <span className={`${mobileActionButtonClass} inline-flex`}>
              <Menu className="h-5 w-5" />
            </span>
          </div>
        </div>
      </div>
    </header>
  );

  return (
    <>
      <div className={`h-[65.5px] md:h-[76.5px] ${className}`} />
      {typeof document !== "undefined" ? createPortal(headerBar, document.body) : headerBar}
      {typeof document !== "undefined" ? createPortal(mobileMenu, document.body) : null}
      {searchOpen && <Suspense fallback={null}><SiteSearchDialog open={searchOpen} onOpenChange={setSearchOpen} /></Suspense>}
    </>
  );
};

export default SiteHeader;
