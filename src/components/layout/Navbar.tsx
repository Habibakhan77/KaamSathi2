"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Languages,
  LayoutGrid,
  MapPin,
  Menu,
  Moon,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SearchOverlay } from "@/components/search/SearchOverlay";
import { TopContactBar } from "@/components/layout/TopContactBar";
import { categoryHref, categoryIcon } from "@/components/common/categoryIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { SupportedLanguage } from "@/lib/i18n/translations";
import { useLocation } from "@/lib/location/LocationContext";
import { DEFAULT_REGION, SWAT_AREAS, SelectedLocation } from "@/lib/location/swat-areas";
import { useCatalog } from "@/lib/api/hooks";
import { pluralize } from "@/lib/format";

// ─── Static data ────────────────────────────────────────────────────────────

const LANGUAGES: { code: SupportedLanguage; native: string; short: string }[] = [
  { code: "en", native: "English", short: "EN" },
  { code: "ur", native: "اردو", short: "UR" },
  { code: "ps", native: "پښتو", short: "PS" },
  { code: "roman_ur", native: "Roman Urdu", short: "RU" },
];

/** "Swat" (default, whole district) first, then the 13 local areas. */
const LOCATION_OPTIONS: SelectedLocation[] = [DEFAULT_REGION, ...SWAT_AREAS];

/** Scroll distance (px) after which the header switches to its compact form. */
const COMPACT_AT = 40;

/** Shared timing for the compact-header animation (off for reduced motion). */
const SHRINK_TRANSITION = "duration-300 ease-out motion-reduce:transition-none";

/** Elements the drawer focus trap cycles through. */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Header palette
const NAV_TEXT = "text-ks-ink dark:text-ks-nightText";
const NAV_HOVER = "hover:text-ks-primary dark:hover:text-ks-glow";
const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 dark:focus-visible:ring-ks-glow dark:focus-visible:ring-offset-ks-nightCard";

/** Outline pill shared by the location and search buttons. */
const OUTLINE_PILL = `items-center h-10 flex-shrink-0 rounded-full border border-ks-line dark:border-ks-nightLine bg-white dark:bg-transparent ${NAV_TEXT} hover:border-ks-secondary/60 hover:bg-ks-mint/60 dark:hover:bg-white/5 dark:hover:border-ks-glow/50 transition-colors ${FOCUS_RING}`;

const MENU_PANEL =
  "bg-white dark:bg-ks-nightCard rounded-2xl border border-ks-line dark:border-ks-nightLine shadow-[0_18px_40px_-14px_rgba(6,40,26,0.35)] overflow-hidden";

// ─── Hooks ──────────────────────────────────────────────────────────────────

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

/** Open/close state for a small popover: closes on outside click and Escape. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null!);
  const refs = useMemo(() => [ref], []);
  const close = useCallback(() => setOpen(false), []);
  useOutsideClick(refs, close);
  useEscape(open, close);
  return { open, setOpen, ref, close };
}

// ─── Swat location selector (uses the shared LocationContext) ───────────────

interface LocationSelectorProps {
  /** `bar`: compact pill in the navbar. `drawer`: full-width field in the menu drawer. */
  variant?: "bar" | "drawer";
}

function LocationSelector({ variant = "bar" }: LocationSelectorProps) {
  const { location, setLocation } = useLocation();
  const { open, setOpen, ref } = usePopover();
  const listId = useId();
  const inDrawer = variant === "drawer";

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
        className={`flex ${OUTLINE_PILL} font-semibold ${
          inDrawer
            ? "w-full h-11 gap-2 px-4 text-[15px]"
            : // 1024–1279px: pin only, so the centred links keep their room
              "gap-1.5 pl-3 pr-2.5 text-sm lg:max-xl:w-10 lg:max-xl:justify-center lg:max-xl:px-0"
        }`}
      >
        <MapPin className="w-4 h-4 flex-shrink-0 text-ks-secondary dark:text-ks-glow fill-ks-secondary dark:fill-ks-glow [&_circle]:fill-white dark:[&_circle]:fill-ks-nightCard" />
        <span className={`truncate ${inDrawer ? "flex-1 text-left" : "max-w-[6rem] xl:max-w-[7rem] lg:max-xl:hidden"}`}>{location}</span>
        <ChevronDown
          strokeWidth={2.5}
          className={`w-4 h-4 flex-shrink-0 text-ks-muted dark:text-ks-nightMuted transition-transform duration-200 ${inDrawer ? "" : "lg:max-xl:hidden"} ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className={`absolute top-full mt-2 z-[60] ${MENU_PANEL} ${inDrawer ? "left-0 right-0" : "right-0 w-56 max-w-[calc(100vw-2rem)]"}`}>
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
                    className={`w-full flex items-center gap-3 px-3 py-[7px] rounded-lg text-[15px] text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary ${
                      selected
                        ? "bg-ks-mint dark:bg-white/5 text-ks-primary dark:text-ks-glow font-semibold"
                        : "text-ks-ink dark:text-ks-nightText hover:bg-ks-mint/70 dark:hover:bg-white/5"
                    }`}
                  >
                    <MapPin
                      className={`w-4 h-4 flex-shrink-0 ${selected ? "text-ks-secondary dark:text-ks-glow" : "text-ks-muted dark:text-ks-nightMuted"}`}
                    />
                    <span className="flex-1 truncate">{loc}</span>
                    {selected && <Check strokeWidth={2.5} className="w-4 h-4 flex-shrink-0 text-ks-secondary dark:text-ks-glow" />}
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

// ─── Top-bar controls: language menu and theme toggle ───────────────────────

const ON_GREEN_BTN =
  "inline-flex items-center justify-center h-8 rounded-full text-white hover:bg-white/15 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

function LanguageMenu() {
  const { language, setLanguage } = useLanguage();
  const { open, setOpen, ref } = usePopover();
  const menuId = useId();
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Language: ${current.native}. Change language`}
        className={`${ON_GREEN_BTN} gap-1 px-2 text-[13px] font-semibold`}
      >
        <Languages aria-hidden="true" className="w-4 h-4" />
        {current.short}
        <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={menuId} role="group" aria-label="Language" className={`absolute right-0 top-full mt-2 z-[70] w-44 p-1.5 ${MENU_PANEL}`}>
          {LANGUAGES.map((l) => {
            const selected = l.code === language;
            return (
              <button
                key={l.code}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setLanguage(l.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary ${
                  selected
                    ? "bg-ks-mint dark:bg-white/5 text-ks-primary dark:text-ks-glow font-semibold"
                    : "text-ks-ink dark:text-ks-nightText hover:bg-ks-mint/70 dark:hover:bg-white/5"
                }`}
              >
                {l.native}
                {selected && <Check aria-hidden="true" strokeWidth={2.5} className="w-4 h-4" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ThemeToggle({ theme, onToggle }: { theme: "light" | "dark"; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`${ON_GREEN_BTN} w-8`}
      aria-label="Toggle dark mode"
      aria-pressed={theme === "dark"}
    >
      {theme === "dark" ? <Sun aria-hidden="true" className="w-[18px] h-[18px] text-ks-accent" /> : <Moon aria-hidden="true" className="w-[18px] h-[18px]" />}
    </button>
  );
}

// ─── Search button ──────────────────────────────────────────────────────────

interface SearchButtonProps {
  onOpen: () => void;
  open: boolean;
  /** Platform shortcut hint, e.g. "Ctrl K" or "⌘ K". */
  shortcut: string;
  className?: string;
}

/** Opens the search overlay. Grows into a "Search… Ctrl K" pill on wide (1536px+) screens. */
function SearchButton({ onOpen, open, shortcut, className = "" }: SearchButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search services"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts="Control+K Meta+K"
      className={`${OUTLINE_PILL} justify-center w-10 2xl:w-auto 2xl:justify-start 2xl:gap-2 2xl:pl-3 2xl:pr-1.5 ${className}`}
    >
      <Search strokeWidth={2.5} className="w-[18px] h-[18px] flex-shrink-0 text-ks-secondary dark:text-ks-glow" aria-hidden="true" />
      <span className="hidden 2xl:inline text-[13px] font-medium whitespace-nowrap text-ks-muted dark:text-ks-nightMuted">Search…</span>
      <kbd className="hidden 2xl:inline-flex items-center h-6 px-1.5 rounded-md border border-ks-line dark:border-ks-nightLine bg-ks-bg dark:bg-ks-night font-sans text-[11px] font-semibold text-ks-muted dark:text-ks-nightMuted whitespace-nowrap">
        {shortcut}
      </kbd>
    </button>
  );
}

// ─── Desktop nav link styling ───────────────────────────────────────────────

/** Desktop nav link. The active page gets a soft green pill and a golden underline. */
function linkCls(active: boolean) {
  return `group relative flex items-center gap-1 h-10 px-2.5 xl:px-4 rounded-xl text-[15px] font-semibold whitespace-nowrap transition-colors ${FOCUS_RING} ${
    active
      ? "bg-ks-mint text-ks-primary dark:bg-white/[0.06] dark:text-ks-glow"
      : `${NAV_TEXT} ${NAV_HOVER} hover:bg-ks-mint/50 dark:hover:bg-white/[0.04]`
  }`;
}

function Underline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute left-1/2 -translate-x-1/2 -bottom-[5px] h-[3px] w-[calc(100%-1.5rem)] rounded-full bg-ks-accent origin-center transition-transform duration-200 motion-reduce:transition-none ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"
      }`}
    />
  );
}

// ─── Auth buttons ───────────────────────────────────────────────────────────

const LOGIN_CLS = `inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border-[1.5px] border-ks-primary dark:border-ks-glow text-ks-primary dark:text-ks-glow text-sm font-bold whitespace-nowrap hover:bg-ks-mint dark:hover:bg-white/5 transition-colors active:scale-[0.97] ${FOCUS_RING}`;

const SIGNUP_CLS = `inline-flex items-center justify-center h-10 px-5 rounded-full bg-ks-primary hover:bg-[#053D27] text-white text-sm font-bold whitespace-nowrap shadow-[0_6px_16px_-8px_rgba(6,78,50,0.8)] transition-colors active:scale-[0.97] dark:bg-ks-secondary dark:hover:bg-[#0A8F51] ${FOCUS_RING}`;

const ICON_BTN = `inline-flex items-center justify-center w-10 h-10 flex-shrink-0 rounded-full ${NAV_TEXT} hover:bg-ks-mint dark:hover:bg-white/5 transition-colors ${FOCUS_RING}`;

// ─── Component ───────────────────────────────────────────────────────────────

export function Navbar() {
  const pathname = usePathname();
  const { language, setLanguage, theme, toggleTheme } = useLanguage();
  const { catalog } = useCatalog();
  const categories = catalog?.categories;
  const drawerId = useId();
  const servicesMenuId = useId();

  const [compact, setCompact] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");

  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const services = usePopover();
  const servicesOpen = services.open;
  const setServicesOpen = services.setOpen;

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

  // Close menus on route change
  useEffect(() => {
    setDrawerOpen(false);
    setServicesOpen(false);
    setSearchOpen(false);
  }, [pathname, setServicesOpen]);

  // Let other fixed UI (the mobile quick-help button) hide while the drawer is open.
  useEffect(() => {
    document.documentElement.classList.toggle("ks-menu-open", drawerOpen);
    return () => document.documentElement.classList.remove("ks-menu-open");
  }, [drawerOpen]);

  const openDrawer = useCallback(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setServicesOpen(false);
    setDrawerOpen(true);
  }, [setServicesOpen]);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // ── Search overlay: the button or Ctrl+K / Cmd+K opens it; focus returns to the opener.
  const searchReturnRef = useRef<HTMLElement | null>(null);
  const openSearch = useCallback(() => {
    searchReturnRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setServicesOpen(false);
    setDrawerOpen(false);
    setSearchOpen(true);
  }, [setServicesOpen]);
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    const opener = searchReturnRef.current;
    if (opener && opener.isConnected && opener.getClientRects().length > 0) {
      requestAnimationFrame(() => opener.focus());
    }
  }, []);

  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) setShortcut("⌘ K");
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
    `flex items-center min-h-[44px] px-3 rounded-xl text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary ${
      isActive(href)
        ? "bg-ks-mint dark:bg-white/[0.06] text-ks-primary dark:text-ks-glow shadow-[inset_3px_0_0_#F5B323]"
        : "text-ks-ink dark:text-ks-nightText hover:bg-ks-mint/60 dark:hover:bg-white/[0.04]"
    }`;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
  ];

  return (
    <>
      <TopContactBar
        actions={
          <>
            <LanguageMenu />
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </>
        }
      />

      {/* The sticky wrapper always reserves the full-size header height (bar + 1px
          border), so shrinking the header never moves the page content below it.
          It ignores pointer events so the strip uncovered by the shrink stays clickable. */}
      <div className="sticky top-0 z-40 h-[57px] md:h-[65px] pointer-events-none">
        <header
          className={`pointer-events-auto w-full border-b transition-[background-color,box-shadow,border-color] ${SHRINK_TRANSITION} ${
            compact
              ? "bg-white/90 dark:bg-ks-nightCard/90 backdrop-blur-md border-ks-line/80 dark:border-ks-nightLine shadow-[0_10px_28px_-16px_rgba(6,40,26,0.35)]"
              : "bg-white dark:bg-ks-nightCard border-ks-line/70 dark:border-ks-nightLine/60"
          }`}
        >
          <nav
            aria-label="Main navigation"
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex lg:grid lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-3 lg:gap-4 min-w-0 transition-[height] ${SHRINK_TRANSITION} ${
              compact ? "h-[52px] md:h-14" : "h-14 md:h-16"
            }`}
          >
            {/* ── LEFT: Logo ─────────────────────────────────────────────── */}
            <div
              className={`flex-shrink-0 flex items-center justify-self-start origin-left rtl:origin-right transition-transform ${SHRINK_TRANSITION} ${
                compact ? "scale-90" : ""
              }`}
            >
              <span className="flex md:hidden">
                <Logo size="navSm" showTagline={false} />
              </span>
              <span className="hidden md:flex">
                <Logo size="nav" showTagline tagline="Your Local Service Partner" />
              </span>
            </div>

            {/* ── CENTRE: Nav links (desktop, truly centred by the 3-column grid) ── */}
            <div className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1.5">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} className={linkCls(isActive(l.href))} aria-current={isActive(l.href) ? "page" : undefined}>
                  {l.label}
                  <Underline active={isActive(l.href)} />
                </Link>
              ))}

              {/* Services dropdown (categories from the database) */}
              <div className="relative" ref={services.ref}>
                <button
                  type="button"
                  onClick={() => setServicesOpen((v) => !v)}
                  className={linkCls(isActive("/services"))}
                  aria-expanded={servicesOpen}
                  aria-controls={servicesMenuId}
                >
                  Services
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className={`w-4 h-4 transition-transform duration-200 ${servicesOpen ? "rotate-180" : ""}`}
                  />
                  <Underline active={isActive("/services")} />
                </button>

                {servicesOpen && (
                  <div
                    id={servicesMenuId}
                    className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[34rem] max-w-[calc(100vw-2rem)] z-[60] ${MENU_PANEL}`}
                  >
                    <ul className="grid grid-cols-2 gap-1 p-2">
                      {(categories ?? []).map((c) => {
                        const Icon = categoryIcon(c.icon);
                        return (
                          <li key={c.id}>
                            <Link
                              href={categoryHref(c.id)}
                              onClick={() => setServicesOpen(false)}
                              className="group/item flex items-center gap-3 p-2.5 rounded-xl hover:bg-ks-mint/70 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary"
                            >
                              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-ks-mint text-ks-primary group-hover/item:bg-ks-primary group-hover/item:text-white dark:bg-white/[0.06] dark:text-ks-glow transition-colors">
                                <Icon aria-hidden="true" className="w-5 h-5" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-ks-ink dark:text-ks-nightText">{c.name}</span>
                                <span className="block text-xs text-ks-muted dark:text-ks-nightMuted">
                                  {pluralize(c.providerCount, "verified ustad")}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                      {!categories &&
                        Array.from({ length: 8 }, (_, i) => (
                          <li key={i} className="flex items-center gap-3 p-2.5" aria-hidden="true">
                            <span className="h-10 w-10 rounded-xl bg-ks-mint dark:bg-white/5 animate-pulse" />
                            <span className="h-3 w-28 rounded bg-ks-mint dark:bg-white/5 animate-pulse" />
                          </li>
                        ))}
                    </ul>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="flex items-center justify-between px-5 py-3 border-t border-ks-line dark:border-ks-nightLine bg-ks-bg dark:bg-ks-night text-sm font-semibold text-ks-primary dark:text-ks-glow hover:bg-ks-mint dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ks-secondary"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LayoutGrid aria-hidden="true" className="w-4 h-4" />
                        View all services
                      </span>
                      <ArrowRight aria-hidden="true" className="w-4 h-4 rtl:-scale-x-100" />
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/become-provider"
                className={linkCls(isActive("/become-provider"))}
                aria-current={isActive("/become-provider") ? "page" : undefined}
              >
                Become a Provider
                <Underline active={isActive("/become-provider")} />
              </Link>
            </div>

            {/* ── RIGHT: Location, search, Login, Sign Up; menu below 1024px ── */}
            <div
              className={`flex items-center justify-self-end gap-1 md:gap-2.5 ml-auto lg:ml-0 min-w-0 flex-shrink-0 origin-right rtl:origin-left transition-transform ${SHRINK_TRANSITION} ${
                compact ? "md:scale-[0.94]" : ""
              }`}
            >
              <div className="hidden md:block">
                <LocationSelector />
              </div>

              <SearchButton onOpen={openSearch} open={searchOpen} shortcut={shortcut} className="hidden md:inline-flex" />
              {/* Phones: a plain icon next to the menu */}
              <button
                type="button"
                onClick={openSearch}
                className={`${ICON_BTN} md:hidden`}
                aria-label="Search services"
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
              >
                <Search aria-hidden="true" strokeWidth={2.25} className="w-[21px] h-[21px]" />
              </button>

              <Link href="/login" className={`hidden md:inline-flex ${LOGIN_CLS}`}>
                <User aria-hidden="true" className="w-4 h-4 lg:max-xl:hidden" />
                Login
              </Link>
              <Link href="/register" className={`hidden md:inline-flex ${SIGNUP_CLS}`}>
                Sign Up
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                className={`${ICON_BTN} lg:hidden md:ml-0.5`}
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
                aria-controls={drawerId}
              >
                <Menu aria-hidden="true" className="w-[22px] h-[22px]" />
              </button>
            </div>
          </nav>
        </header>
      </div>

      {searchOpen && <SearchOverlay onClose={closeSearch} />}

      {/* ── MENU DRAWER (below 1024px) ──────────────────────────────────────── */}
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
        className={`fixed inset-y-0 right-0 z-[90] w-[88vw] max-w-sm flex flex-col bg-white dark:bg-ks-nightCard shadow-[-12px_0_40px_-12px_rgba(6,20,12,0.45)] duration-300 ease-out motion-reduce:transition-none ${
          drawerOpen ? "translate-x-0 visible transition-transform" : "translate-x-full invisible transition-[transform,visibility]"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between gap-3 h-16 px-4 sm:px-5 border-b border-ks-line dark:border-ks-nightLine flex-shrink-0">
          <Logo size="navSm" showTagline tagline="Your Local Service Partner" />
          <button ref={closeBtnRef} type="button" onClick={closeDrawer} className={`${ICON_BTN} -mr-1`} aria-label="Close menu">
            <X aria-hidden="true" className="w-[22px] h-[22px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-5">
          {/* Location */}
          <section aria-labelledby={`${drawerId}-loc`}>
            <h2 id={`${drawerId}-loc`} className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ks-muted dark:text-ks-nightMuted">
              Your area
            </h2>
            <LocationSelector variant="drawer" />
          </section>

          {/* Navigation */}
          <nav aria-label="Menu" className="space-y-1">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={closeDrawer} className={drawerLinkCls(l.href)} aria-current={isActive(l.href) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}

            <div>
              <Link href="/services" onClick={closeDrawer} className={`justify-between ${drawerLinkCls("/services")}`}>
                Services
                <ChevronRight aria-hidden="true" className="w-4 h-4 rtl:-scale-x-100" />
              </Link>
              <ul className="mt-1 ml-4 pl-3 border-l-2 border-ks-mint dark:border-ks-nightLine space-y-0.5">
                {(categories ?? []).map((c) => {
                  const Icon = categoryIcon(c.icon);
                  return (
                    <li key={c.id}>
                      <Link
                        href={categoryHref(c.id)}
                        onClick={closeDrawer}
                        className="flex items-center gap-2.5 min-h-[40px] px-2 rounded-lg text-sm text-ks-ink/85 dark:text-ks-nightMuted hover:bg-ks-mint/60 dark:hover:bg-white/5 hover:text-ks-primary dark:hover:text-ks-glow transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary"
                      >
                        <Icon aria-hidden="true" className="w-4 h-4 text-ks-secondary dark:text-ks-glow flex-shrink-0" />
                        {c.name}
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
              Need Help?
            </Link>
            <Link href="/#faq" onClick={closeDrawer} className={drawerLinkCls("/#faq")}>
              FAQs
            </Link>
          </nav>

          {/* Preferences (tablets keep the theme toggle in the top bar) */}
          <section aria-labelledby={`${drawerId}-prefs`} className="space-y-3">
            <h2 id={`${drawerId}-prefs`} className="px-1 text-[11px] font-semibold uppercase tracking-wider text-ks-muted dark:text-ks-nightMuted">
              Preferences
            </h2>
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === "dark"}
              className="md:hidden w-full flex items-center gap-3 px-3 h-11 rounded-xl border border-ks-line dark:border-ks-nightLine text-[15px] font-semibold text-ks-ink dark:text-ks-nightText hover:bg-ks-mint/60 dark:hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary"
            >
              {theme === "dark" ? <Sun aria-hidden="true" className="w-[18px] h-[18px] text-ks-accent" /> : <Moon aria-hidden="true" className="w-[18px] h-[18px]" />}
              <span className="flex-1 text-left">Dark mode</span>
              <span aria-hidden="true" className={`relative w-10 h-6 rounded-full transition-colors ${theme === "dark" ? "bg-ks-secondary" : "bg-gray-300"}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${theme === "dark" ? "translate-x-4" : ""}`} />
              </span>
            </button>
            <div role="group" aria-label="Language" className="grid grid-cols-2 gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  aria-pressed={language === l.code}
                  className={`h-10 rounded-xl text-sm font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary ${
                    language === l.code
                      ? "border-ks-secondary dark:border-ks-glow bg-ks-mint dark:bg-white/5 text-ks-primary dark:text-ks-glow"
                      : "border-ks-line dark:border-ks-nightLine text-ks-ink dark:text-ks-nightText hover:border-ks-secondary dark:hover:border-ks-glow"
                  }`}
                >
                  {l.native}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Auth */}
        <div className="flex-shrink-0 grid grid-cols-2 gap-3 px-4 sm:px-5 py-4 border-t border-ks-line dark:border-ks-nightLine">
          <Link href="/login" onClick={closeDrawer} className={`${LOGIN_CLS} w-full`}>
            <User aria-hidden="true" className="w-4 h-4" />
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
