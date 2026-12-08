"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  MapPin,
  Menu,
  X,
  Zap,
  Droplets,
  Wind,
  Hammer,
  Sun,
  Moon,
  Paintbrush,
  Baby,
  Wrench,
  Check,
  User,
  Search,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { TopContactBar, TopBarDivider } from "@/components/layout/TopContactBar";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { SupportedLanguage } from "@/lib/i18n/translations";
import { useLocation } from "@/lib/location/LocationContext";
import { DEFAULT_REGION, SWAT_AREAS, SelectedLocation } from "@/lib/location/swat-areas";

// â”€â”€â”€ Static data â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const SERVICE_CATEGORIES = [
  { label: "Electrician", href: "/services?cat=electrician", icon: Zap },
  { label: "Nanny & Home Care", href: "/services?cat=nanny", icon: Baby },
  { label: "Plumbing & Sanitary", href: "/services?cat=plumber", icon: Droplets },
  { label: "AC & Refrigeration", href: "/services?cat=ac-technician", icon: Wind },
  { label: "Carpenter & Wood", href: "/services?cat=carpenter", icon: Hammer },
  { label: "Solar & Inverter", href: "/services?cat=solar", icon: Sun },
  { label: "Painter & Finisher", href: "/services?cat=painter", icon: Paintbrush },
  { label: "Appliance Repair", href: "/services?cat=appliance", icon: Wrench },
];

const LANGUAGES: { code: SupportedLanguage; native: string }[] = [
  { code: "en", native: "English" },
  { code: "ur", native: "Ø§Ø±Ø¯Ùˆ" },
  { code: "ps", native: "Ù¾ÚšØªÙˆ" },
  { code: "roman_ur", native: "Roman Urdu" },
];

/** "Swat" (default, whole district) first, then the 13 local areas. */
const LOCATION_OPTIONS: SelectedLocation[] = [DEFAULT_REGION, ...SWAT_AREAS];

/** List label: the whole-district option says so explicitly. */
const optionLabel = (loc: SelectedLocation) => (loc === DEFAULT_REGION ? `${DEFAULT_REGION} (All areas)` : loc);

/** Scroll distance (px) after which the header switches to its compact form. */
const COMPACT_AT = 40;

/** Shared timing for the compact-header animation (off for reduced motion). */
const SHRINK_TRANSITION = "duration-300 ease-out motion-reduce:transition-none";

/** Elements the drawer focus trap cycles through. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Header palette (kept local so the reference look is easy to tweak)
const NAV_TEXT = "text-[#151F18] dark:text-white";
const NAV_HOVER = "hover:text-[#0B4A2B] dark:hover:text-[#5FD9A3]";
/** 1.5px dark-green outline shared by the search, location and Login pills. */
const OUTLINE =
  "border-[1.5px] border-[#0B4A2B] dark:border-[#5FD9A3]/70 bg-white dark:bg-transparent hover:bg-[#F1F8F3] dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#13221B]";
/** Pill heights: 44px on phones and laptops, 48px from 1280px (the reference size). */
const PILL_H = "h-11 xl:h-12";

// â”€â”€â”€ Hooks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function useOutsideClick(refs: React.RefObject<HTMLElement>[], handler: () => void) {
  useEffect(() => {
    const listener = (e: MouseEvent | TouchEvent) => {
      if (refs.every((r) => r.current && !r.current.contains(e.target as Node))) {
        handler();
      }
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener, { passive: true });
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [refs, handler]);
}

function useEscape(active: boolean, handler: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handler();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, handler]);
}

// â”€â”€â”€ Swat location selector (uses the shared LocationContext) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface LocationSelectorProps {
  /** `bar`: compact pill in the navbar. `drawer`: full-width field in the menu drawer. */
  variant?: "bar" | "drawer";
}

function LocationSelector({ variant = "bar" }: LocationSelectorProps) {
  const { location, setLocation } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null!);
  const refs = useMemo(() => [ref], []);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  const inDrawer = variant === "drawer";

  useOutsideClick(refs, close);
  useEscape(open, close);

  const select = (loc: SelectedLocation) => {
    setLocation(loc);
    setOpen(false);
  };

  return (
    <div className={`relative ${inDrawer ? "w-full" : "min-w-0"}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-label={`Service location: ${location}. Change location`}
        className={`flex items-center rounded-full font-bold ${NAV_TEXT} ${OUTLINE} ${
          inDrawer
            ? "w-full h-11 gap-2 px-4 text-[15px]"
            : // Phones: a round pin-only button. Tablet and up: pin + area + chevron.
              `${PILL_H} w-11 justify-center md:w-auto md:justify-start gap-1.5 xl:gap-2 md:pl-4 md:pr-3.5 lg:pl-3 lg:pr-2.5 xl:pl-4 xl:pr-3.5 text-[15px] lg:text-[14px] xl:text-[17px]`
        }`}
      >
        <MapPin className="w-[18px] h-[18px] xl:w-5 xl:h-5 flex-shrink-0 text-[#0B4A2B] dark:text-[#5FD9A3] fill-[#0B4A2B] dark:fill-[#5FD9A3] [&_circle]:fill-white dark:[&_circle]:fill-[#13221B]" />
        <span
          className={`truncate ${
            inDrawer ? "flex-1 text-left" : "hidden md:inline max-w-[6.5rem] xl:max-w-[8rem]"
          }`}
        >
          {inDrawer ? optionLabel(location) : location}
        </span>
        <ChevronDown
          strokeWidth={2.5}
          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${inDrawer ? "" : "hidden md:block"} ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className={`absolute top-full mt-2 z-[60] bg-white dark:bg-[#111F18] rounded-xl border border-gray-100 dark:border-[#24382E] shadow-[0_10px_30px_-8px_rgba(15,61,36,0.25)] overflow-hidden ${
            inDrawer ? "left-0 right-0" : "right-0 w-56 max-w-[calc(100vw-2rem)]"
          }`}
        >
          <ul
            id={listId}
            role="listbox"
            aria-label="Select your area in Swat"
            className="p-1.5 max-h-[min(30rem,calc(100vh-9rem))] overflow-y-auto overscroll-contain"
          >
            {LOCATION_OPTIONS.map((loc) => {
              const selected = location === loc;
              return (
                <li key={loc} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => select(loc)}
                    className={`w-full flex items-center gap-3 px-3 py-[7px] rounded-lg text-[15px] text-left transition-colors ${
                      selected
                        ? "bg-green-50 dark:bg-green-950/50 text-[#0A5C2E] dark:text-[#1EB55E] font-semibold"
                        : "text-gray-800 dark:text-gray-200 hover:bg-green-50/70 dark:hover:bg-green-950/30 hover:text-[#0A5C2E] dark:hover:text-[#1EB55E]"
                    }`}
                  >
                    <MapPin
                      className={`w-4 h-4 flex-shrink-0 ${
                        selected ? "text-[#0A5C2E] dark:text-[#1EB55E]" : "text-gray-500 dark:text-gray-400"
                      }`}
                    />
                    <span className="flex-1 truncate">{optionLabel(loc)}</span>
                    {selected && (
                      <Check strokeWidth={2.5} className="w-4 h-4 flex-shrink-0 text-[#0A5C2E] dark:text-[#1EB55E]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// â”€â”€â”€ Utility buttons (theme toggle + menu) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type Tone = "onGreen" | "onWhite";

const UTILITY_BASE =
  "inline-flex items-center justify-center w-10 h-10 flex-shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2";

const UTILITY_TONE: Record<Tone, string> = {
  onGreen:
    "text-white hover:bg-white/15 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4A2B]",
  onWhite: `${NAV_TEXT} hover:bg-[#F1F8F3] dark:hover:bg-white/5 ${NAV_HOVER} focus-visible:ring-[#0A5C2E] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#13221B]`,
};

interface UtilityButtonsProps {
  tone: Tone;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  menuOpen: boolean;
  onOpenMenu: () => void;
  drawerId: string;
}

/**
 * Green bar: theme toggle, a thin divider, then the hamburger.
 * White card (phones, or once the green bar has scrolled away): the hamburger
 * only; the theme toggle is then in the menu drawer, so there is never more
 * than one of each on screen.
 */
function UtilityButtons({ tone, theme, onToggleTheme, menuOpen, onOpenMenu, drawerId }: UtilityButtonsProps) {
  const cls = `${UTILITY_BASE} ${UTILITY_TONE[tone]}`;
  return (
    <>
      {tone === "onGreen" && (
        <>
          <button
            type="button"
            onClick={onToggleTheme}
            className={cls}
            aria-label="Toggle dark mode"
            aria-pressed={theme === "dark"}
          >
            {theme === "dark" ? <Sun className="w-[22px] h-[22px] text-white" /> : <Moon className="w-[22px] h-[22px]" />}
          </button>
          <TopBarDivider />
        </>
      )}
      <button
        type="button"
        onClick={onOpenMenu}
        className={cls}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-controls={drawerId}
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
}

// â”€â”€â”€ Search button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface SearchButtonProps {
  onOpen: () => void;
  open: boolean;
  /** Platform shortcut hint, e.g. "Ctrl K" or "âŒ˜ K" (shown as a tooltip). */
  shortcut: string;
  className?: string;
}

/** Round button that opens the search overlay. Same outline as the location pill. */
function SearchButton({ onOpen, open, shortcut, className = "" }: SearchButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search services"
      title={`Search services (${shortcut})`}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts="Control+K Meta+K"
      className={`items-center justify-center ${PILL_H} w-11 xl:w-12 flex-shrink-0 rounded-full ${OUTLINE} ${className}`}
    >
      <Search strokeWidth={2.4} className="w-5 h-5 xl:w-[22px] xl:h-[22px] flex-shrink-0 text-[#0B4A2B] dark:text-[#5FD9A3]" aria-hidden="true" />
    </button>
  );
}

// â”€â”€â”€ Desktop nav link styling â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

/** Desktop nav link: bold near-black text; the active page sits in a soft green pill. */
const linkCls = (active: boolean) =>
  `flex items-center gap-1 xl:gap-1.5 h-11 px-2.5 xl:px-3 rounded-full text-[14px] xl:text-base font-bold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] ${
    active
      ? "bg-[#E6F2EA] text-[#0B4A2B] dark:bg-[#5FD9A3]/15 dark:text-[#5FD9A3]"
      : `${NAV_TEXT} hover:bg-[#F1F8F3] dark:hover:bg-white/5 ${NAV_HOVER}`
  }`;

// â”€â”€â”€ Auth buttons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const LOGIN_CLS = `inline-flex items-center justify-center gap-1.5 ${PILL_H} px-5 lg:px-4 xl:px-6 rounded-full ${OUTLINE} text-[#0B4A2B] dark:text-[#5FD9A3] text-[15px] lg:text-[14px] xl:text-[17px] font-bold whitespace-nowrap active:scale-95`;

const SIGNUP_CLS = `inline-flex items-center justify-center ${PILL_H} px-5 lg:px-4 xl:px-6 rounded-full bg-[#F5B323] hover:bg-[#E3A114] text-[#0B4A2B] text-[15px] lg:text-[14px] xl:text-[17px] font-extrabold whitespace-nowrap transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B323] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#13221B]`;

/** Thin vertical divider inside the white card (desktop, full-size header only:
 *  the compact header needs that room for the menu button). */
function CardDivider({ compact }: { compact: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`hidden w-px h-10 flex-shrink-0 bg-[#DDE5E0] dark:bg-[#2A3F33] ${compact ? "" : "xl:block"}`}
    />
  );
}

// â”€â”€â”€ Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, theme, toggleTheme } = useLanguage();
  const drawerId = useId();

  const [compact, setCompact] = useState(false);
  /** True once the green top bar is fully out of view (always true on phones, where it is not shown). */
  const [topBarHidden, setTopBarHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");

  const topBarRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const servicesRef = useRef<HTMLDivElement>(null!);
  const servicesRefs = useMemo(() => [servicesRef], []);

  // Compact header after scrolling past COMPACT_AT. One rAF per frame at most;
  // React skips the re-render when the value has not changed.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setCompact(window.scrollY > COMPACT_AT);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Track whether the green top bar is on screen, so the utility buttons are
  // shown in exactly one place: the top bar, or the sticky white navbar.
  useEffect(() => {
    const el = topBarRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setTopBarHidden(!entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close menus on route change
  useEffect(() => {
    setDrawerOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  // Let other fixed UI (the mobile quick-help button) hide while the drawer is open.
  useEffect(() => {
    document.documentElement.classList.toggle("ks-menu-open", drawerOpen);
    return () => document.documentElement.classList.remove("ks-menu-open");
  }, [drawerOpen]);

  useOutsideClick(servicesRefs, useCallback(() => setServicesOpen(false), []));

  const openDrawer = useCallback(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setServicesOpen(false);
    setDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // â”€â”€ Search overlay: the button or Ctrl+K / Cmd+K opens it; focus returns to the opener.
  const searchReturnRef = useRef<HTMLElement | null>(null);
  const openSearch = useCallback(() => {
    searchReturnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setServicesOpen(false);
    setDrawerOpen(false);
    setSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    const opener = searchReturnRef.current;
    if (opener && opener.isConnected && opener.getClientRects().length > 0) {
      requestAnimationFrame(() => opener.focus());
    }
  }, []);

  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) setShortcut("âŒ˜ K");
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen, openSearch, closeSearch]);

  // Route change closes the search too.
  useEffect(() => setSearchOpen(false), [pathname]);

  // Drawer: lock page scroll, focus the close button, trap Tab, close on Escape,
  // and hand focus back to the button that opened it.
  useEffect(() => {
    if (!drawerOpen) return;
    const { body } = document;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setDrawerOpen(false);
        return;
      }
      const panel = drawerRef.current;
      if (e.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !panel.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = prevOverflow;
      const opener = returnFocusRef.current;
      if (opener && opener.isConnected && opener.getClientRects().length > 0) opener.focus();
    };
  }, [drawerOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);

  const drawerLinkCls = (href: string) =>
    `flex items-center px-3 py-2.5 rounded-lg text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] ${
      isActive(href)
        ? "bg-green-50 dark:bg-green-950/40 text-[#0A5C2E] dark:text-[#1EB55E] border-l-[3px] border-[#F5A623]"
        : "text-[#0F3D24] dark:text-gray-200 hover:bg-green-50 dark:hover:bg-green-950/40"
    }`;

  const utilityProps = {
    theme,
    onToggleTheme: toggleTheme,
    menuOpen: drawerOpen,
    onOpenMenu: openDrawer,
    drawerId,
  };

  return (
    <>
      <TopContactBar barRef={topBarRef} actions={<UtilityButtons tone="onGreen" {...utilityProps} />} />

      {/* The sticky wrapper always reserves the full-size header height (card + an
          8px gap), so shrinking the card never moves the page content below it.
          It ignores pointer events so the strip uncovered by the shrink stays clickable. */}
      <div className="sticky top-0 z-40 h-[72px] md:h-[84px] pointer-events-none">
        <div
          className={`max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 transition-[padding] ${SHRINK_TRANSITION} ${
            compact ? "pt-2" : "pt-2 md:pt-0"
          }`}
        >
          <header
            className={`pointer-events-auto rounded-[20px] border transition-[background-color,box-shadow] ${SHRINK_TRANSITION} ${
              compact
                ? "bg-white/90 dark:bg-[#13221B]/90 backdrop-blur-md border-[#E8EEEA] dark:border-[#24382E] shadow-[0_14px_34px_-14px_rgba(11,74,43,0.35)]"
                : "bg-white dark:bg-[#13221B] border-[#EEF2EF] dark:border-[#24382E] shadow-[0_14px_30px_-16px_rgba(11,74,43,0.26)]"
            }`}
          >
          <nav
            aria-label="Main navigation"
            className={`px-3 sm:px-5 lg:px-4 xl:px-6 flex items-center gap-3 xl:gap-4 min-w-0 transition-[height] ${SHRINK_TRANSITION} ${
              compact ? "h-16" : "h-16 md:h-[76px]"
            }`}
          >
            {/* â”€â”€ LEFT: Logo â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
            <div
              className={`flex-shrink-0 flex items-center origin-left rtl:origin-right transition-transform ${SHRINK_TRANSITION} ${
                compact ? "scale-90" : ""
              }`}
            >
              {/* Narrow phones (<400px) use the small logo so nothing overflows */}
              <span className="flex min-[400px]:hidden">
                <Logo size="sm" swoosh />
              </span>
              <span className="hidden min-[400px]:flex md:hidden">
                <Logo size="navSm" swoosh />
              </span>
              <span className="hidden md:flex lg:hidden">
                <Logo size="nav" swoosh />
              </span>
              <span className="hidden lg:flex xl:hidden">
                <Logo size="navSm" swoosh />
              </span>
              <span className="hidden xl:flex">
                <Logo size="header" swoosh />
              </span>
            </div>

            <CardDivider compact={compact} />

            {/* â”€â”€ CENTER: Nav links (desktop) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-1 justify-center min-w-0">
              <Link href="/" className={linkCls(isActive("/"))} aria-current={isActive("/") ? "page" : undefined}>
                Home
              </Link>

              <Link href="/about" className={linkCls(isActive("/about"))} aria-current={isActive("/about") ? "page" : undefined}>
                About Us
              </Link>

              {/* Services dropdown */}
              <div className="relative" ref={servicesRef}>
                <button
                  type="button"
                  onClick={() => setServicesOpen((v) => !v)}
                  className={linkCls(isActive("/services"))}
                  aria-expanded={servicesOpen}
                  aria-haspopup="true"
                >
                  Services
                  <ChevronDown
                    strokeWidth={2.5}
                    className={`w-[18px] h-[18px] transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {servicesOpen && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-60 bg-white dark:bg-[#111F18] rounded-xl border border-gray-100 dark:border-[#24382E] shadow-[0_10px_30px_-8px_rgba(15,61,36,0.25)] overflow-hidden z-[60]">
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-[#0A5C2E] dark:text-[#1EB55E] bg-green-50 dark:bg-green-950/40 hover:bg-green-100 dark:hover:bg-green-950/60 transition-colors"
                    >
                      View All Services
                      <ChevronDown className="w-3.5 h-3.5 -rotate-90" />
                    </Link>
                    <div className="py-1">
                      {SERVICE_CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        return (
                          <Link
                            key={cat.href}
                            href={cat.href}
                            onClick={() => setServicesOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-green-50 dark:hover:bg-green-950/40 hover:text-[#0A5C2E] dark:hover:text-[#1EB55E] transition-colors"
                          >
                            <Icon className="w-4 h-4 text-[#0A5C2E] dark:text-[#1EB55E] flex-shrink-0" />
                            {cat.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/become-provider"
                className={linkCls(isActive("/become-provider"))}
                aria-current={isActive("/become-provider") ? "page" : undefined}
              >
                Become a Provider
              </Link>
            </div>

            <CardDivider compact={compact} />

            {/* â”€â”€ RIGHT: Search, Location, Login, Sign Up (+ menu when the top bar is gone) â”€â”€ */}
            <div
              className={`flex items-center gap-2 xl:gap-3 ml-auto lg:ml-0 min-w-0 flex-shrink-0 origin-right rtl:origin-left transition-transform ${SHRINK_TRANSITION} ${
                compact ? "md:scale-[0.92]" : ""
              }`}
            >
              <SearchButton onOpen={openSearch} open={searchOpen} shortcut={shortcut} className="inline-flex" />

              <LocationSelector />

              <Link href="/login" className={`hidden md:inline-flex ${LOGIN_CLS}`}>
                Login
              </Link>
              <Link href="/register" className={`hidden md:inline-flex ${SIGNUP_CLS}`}>
                Sign Up
              </Link>

              {/* Phones: always here (no top bar). Tablet/desktop: only once the top bar has scrolled away. */}
              <div className={`${topBarHidden ? "flex" : "flex md:hidden"} items-center gap-1 -mr-1 md:-mr-2`}>
                <UtilityButtons tone="onWhite" {...utilityProps} />
              </div>
            </div>
          </nav>
          </header>
        </div>
      </div>

      {searchOpen && <SearchOverlay onClose={closeSearch} />}

      {/* â”€â”€ MENU DRAWER (all sizes) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={`fixed inset-0 z-[80] bg-[#06140C]/50 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <div
        ref={drawerRef}
        id={drawerId}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        // Opening: visibility flips instantly (so focus can move in); closing: it
        // waits for the slide-out to finish.
        className={`fixed inset-y-0 right-0 z-[90] w-[88vw] max-w-sm flex flex-col bg-white dark:bg-[#111F18] shadow-[-12px_0_40px_-12px_rgba(6,20,12,0.45)] duration-300 ease-out motion-reduce:transition-none ${
          drawerOpen ? "translate-x-0 visible transition-transform" : "translate-x-full invisible transition-[transform,visibility]"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between gap-3 h-16 px-4 sm:px-5 border-b border-gray-100 dark:border-[#24382E] flex-shrink-0">
          <Logo size="navSm" showTagline={false} />
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDrawer}
            className={`${UTILITY_BASE} ${UTILITY_TONE.onWhite} -mr-1`}
            aria-label="Close menu"
          >
            <X className="w-[22px] h-[22px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-5">
          {/* Location */}
          <section aria-labelledby={`${drawerId}-loc`}>
            <h2 id={`${drawerId}-loc`} className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Your area
            </h2>
            <LocationSelector variant="drawer" />
          </section>

          {/* Navigation */}
          <nav aria-label="Menu" className="space-y-1">
            <Link href="/" onClick={closeDrawer} className={drawerLinkCls("/")}>
              Home
            </Link>
            <Link href="/about" onClick={closeDrawer} className={drawerLinkCls("/about")}>
              About Us
            </Link>

            <div>
              <Link href="/services" onClick={closeDrawer} className={`justify-between ${drawerLinkCls("/services")}`}>
                Services
                <ChevronRight className="w-4 h-4" />
              </Link>
              <ul className="mt-1 ml-4 pl-3 border-l-2 border-green-100 dark:border-green-900/60 space-y-0.5">
                {SERVICE_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <li key={cat.href}>
                      <Link
                        href={cat.href}
                        onClick={closeDrawer}
                        className="flex items-center gap-2.5 px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-950/40 hover:text-[#0A5C2E] dark:hover:text-[#1EB55E] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E]"
                      >
                        <Icon className="w-4 h-4 text-[#0A5C2E] dark:text-[#1EB55E] flex-shrink-0" />
                        {cat.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Link href="/become-provider" onClick={closeDrawer} className={drawerLinkCls("/become-provider")}>
              Become a Provider
            </Link>
            <Link href="/contact" onClick={closeDrawer} className={drawerLinkCls("/contact")}>
              Contact
            </Link>
          </nav>

          {/* Preferences */}
          <section aria-labelledby={`${drawerId}-prefs`} className="space-y-3">
            <h2 id={`${drawerId}-prefs`} className="px-1 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Preferences
            </h2>
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === "dark"}
              className="w-full flex items-center gap-3 px-3 h-11 rounded-lg border border-gray-200 dark:border-[#345041] text-[15px] font-semibold text-[#0F3D24] dark:text-gray-200 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E]"
            >
              {theme === "dark" ? <Sun className="w-[18px] h-[18px] text-amber-400" /> : <Moon className="w-[18px] h-[18px]" />}
              <span className="flex-1 text-left">Dark mode</span>
              <span
                aria-hidden="true"
                className={`relative w-10 h-6 rounded-full transition-colors ${
                  theme === "dark" ? "bg-[#1EB55E]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    theme === "dark" ? "translate-x-4" : ""
                  }`}
                />
              </span>
            </button>
            <div role="group" aria-label="Language" className="grid grid-cols-2 gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  aria-pressed={language === l.code}
                  className={`h-10 rounded-lg text-sm font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] ${
                    language === l.code
                      ? "border-[#0A5C2E] dark:border-[#1EB55E] bg-green-50 dark:bg-green-950/40 text-[#0A5C2E] dark:text-[#1EB55E]"
                      : "border-gray-200 dark:border-[#345041] text-gray-700 dark:text-gray-300 hover:border-[#0A5C2E] dark:hover:border-[#1EB55E]"
                  }`}
                >
                  {l.native}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Auth */}
        <div className="flex-shrink-0 grid grid-cols-2 gap-3 px-4 sm:px-5 py-4 border-t border-gray-100 dark:border-[#24382E]">
          <Link href="/login" onClick={closeDrawer} className={`${LOGIN_CLS} w-full`}>
            <User className="w-4 h-4" />
            Login
          </Link>
          <Link href="/register" onClick={closeDrawer} className={`${SIGNUP_CLS} w-full`}>
            Sign Up
          </Link>
        </div>
      </div>
    </>
  );
}

export default Navbar;
