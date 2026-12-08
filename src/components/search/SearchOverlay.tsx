"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Baby,
  CornerDownLeft,
  Droplets,
  Hammer,
  Mic,
  MicOff,
  Paintbrush,
  Search,
  Sparkles,
  Sun,
  TrendingUp,
  Tv,
  Wind,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useCatalog } from "@/lib/api/hooks";
import { CATEGORY_KEYWORDS } from "@/lib/ai/keywords";
import { pluralize } from "@/lib/format";
import type { Category } from "@/lib/types";
import { aiSearchUrl, dispatchAiSearch } from "./aiSearchHandoff";

// ─── Static data ────────────────────────────────────────────────────────────

/** Popular problems, sent as-is to the AI search. */
const POPULAR_SEARCHES: { query: string; icon: LucideIcon }[] = [
  { query: "Mera AC theek se cool nahi kar raha", icon: Wind },
  { query: "Bijli ka breaker trip", icon: Zap },
  { query: "Nanny chahiye", icon: Baby },
  { query: "Pipe leakage", icon: Droplets },
];

/** Lucide icon for each `categories.icon` value in the database. */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Zap,
  Wrench,
  Wind,
  Hammer,
  Sun,
  Paintbrush,
  Sparkles,
  Tv,
  Baby,
  Droplets,
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// ─── Voice input (Web Speech API, same behaviour as the homepage search) ────

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SpeechRecognitionCtor | undefined {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

// ─── Matching ───────────────────────────────────────────────────────────────

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when `word` appears in `text`; short Latin words must be whole words ("ac" ≠ "face"). */
function containsWord(text: string, word: string): boolean {
  const w = word.toLowerCase();
  if (w.length <= 3 && /^[a-z0-9 ]+$/.test(w)) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(w)}($|[^a-z0-9])`).test(text);
  }
  return text.includes(w);
}

interface ScoredCategory {
  category: Category;
  score: number;
  /** The query names the category itself (e.g. "elec", "plumber"), not just a symptom. */
  nameMatch: boolean;
}

/** Ranks categories for a query using their names, tasks and the AI keyword lists. */
function matchCategories(categories: Category[], rawQuery: string): ScoredCategory[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/[\s,.;:!?،]+/).filter((t) => t.length >= 2);

  const scored = categories.map((category) => {
    const names = [category.name, category.nameUrdu, category.namePashto, category.id.replace(/-/g, " ")]
      .filter(Boolean)
      .map((n) => n.toLowerCase());
    let score = 0;
    let nameMatch = false;

    for (const name of names) {
      if (name.includes(q) || (q.length >= 3 && name.split(/\s+/).some((part) => part.startsWith(q)))) {
        score += 10;
        nameMatch = true;
      } else if (tokens.some((t) => t.length >= 3 && name.split(/\s+/).some((part) => part.startsWith(t)))) {
        score += 4;
      }
    }

    for (const word of CATEGORY_KEYWORDS[category.id] ?? []) {
      if (containsWord(q, word)) score += word.length > 3 ? 2 : 1;
      else if (tokens.some((t) => t.length >= 3 && word.toLowerCase().startsWith(t))) score += 1;
    }

    if (q.length >= 3) {
      const extra = [category.description, ...category.popularTasks].join(" ").toLowerCase();
      if (extra.includes(q)) score += 2;
    }

    return { category, score, nameMatch };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

// ─── Options (one list, so the arrow keys walk through every row) ───────────

type Option =
  | { kind: "ai"; id: string; query: string; section: "ask" | "popular"; icon?: LucideIcon }
  | { kind: "category"; id: string; category: Category; section: "matches" | "browse" };

// ─── Component ──────────────────────────────────────────────────────────────

interface SearchOverlayProps {
  onClose: () => void;
}

/** Full-screen (phones) or centred (larger screens) service search, opened from the navbar. */
export function SearchOverlay({ onClose }: SearchOverlayProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  const { catalog, error: catalogError } = useCatalog();
  const baseId = useId();
  const listId = `${baseId}-list`;

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const categories = useMemo(() => catalog?.categories ?? [], [catalog]);
  const trimmed = query.trim();

  const options = useMemo<Option[]>(() => {
    if (!trimmed) {
      return [
        ...POPULAR_SEARCHES.map((p, i): Option => ({
          kind: "ai",
          id: `${baseId}-pop-${i}`,
          query: p.query,
          section: "popular",
          icon: p.icon,
        })),
        ...categories.map((c): Option => ({ kind: "category", id: `${baseId}-cat-${c.id}`, category: c, section: "browse" })),
      ];
    }
    const matches = matchCategories(categories, trimmed);
    const matchOptions = matches.map(
      (m): Option => ({ kind: "category", id: `${baseId}-cat-${m.category.id}`, category: m.category, section: "matches" })
    );
    const ask: Option = { kind: "ai", id: `${baseId}-ask`, query: trimmed, section: "ask" };
    // A category name ("plumb", "electrician") goes straight to that service;
    // a described problem goes to the AI first.
    return matches[0]?.nameMatch ? [...matchOptions, ask] : [ask, ...matchOptions];
  }, [trimmed, categories, baseId]);

  // Highlight the first row whenever the list changes.
  useEffect(() => setActiveIndex(0), [trimmed]);

  // Keep the highlighted row visible while moving with the arrow keys.
  useEffect(() => {
    const id = options[activeIndex]?.id;
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, options]);

  // Open: lock page scroll and focus the input. Close: stop any voice capture.
  useEffect(() => {
    setSpeechSupported(!!getSpeechRecognition());
    const { body } = document;
    const prevOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      body.style.overflow = prevOverflow;
      recognitionRef.current?.stop();
    };
  }, []);

  // Esc closes; Tab stays inside the dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      const panel = panelRef.current;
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
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const askAi = useCallback(
    (q: string) => {
      onClose();
      if (pathname === "/") dispatchAiSearch(q);
      else router.push(aiSearchUrl(q));
    },
    [onClose, pathname, router]
  );

  const openCategory = useCallback(
    (id: string) => {
      onClose();
      const href = `/services?cat=${encodeURIComponent(id)}`;
      // The services page reads ?cat only when it mounts, so reload it when we are already there.
      if (pathname === "/services") window.location.assign(href);
      else router.push(href);
    },
    [onClose, pathname, router]
  );

  const choose = (option: Option | undefined) => {
    if (!option) return;
    if (option.kind === "ai") askAi(option.query);
    else openCategory(option.category.id);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (options.length ? (i + 1) % options.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (options.length ? (i - 1 + options.length) % options.length : 0));
    } else if (e.key === "Home" && !trimmed) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && !trimmed) {
      e.preventDefault();
      setActiveIndex(Math.max(0, options.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(options[activeIndex]);
    }
  };

  const toggleVoice = () => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) return;
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new Recognition();
    recognition.lang = language === "ur" ? "ur-PK" : language === "ps" ? "ps-AF" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (!transcript) return;
      setQuery(transcript);
      askAi(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  // ── Row renderers ──
  const rowBase =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors cursor-pointer";
  const rowState = (active: boolean) =>
    active
      ? "bg-[#EEF7F3] ring-1 ring-[#1FA971]/50 dark:bg-[#1FA971]/15 dark:ring-[#1FA971]/40"
      : "hover:bg-[#F4F8F7] dark:hover:bg-white/5";

  const renderOption = (option: Option, index: number) => {
    const active = index === activeIndex;
    const common = {
      id: option.id,
      role: "option" as const,
      "aria-selected": active,
      onMouseMove: () => activeIndex !== index && setActiveIndex(index),
      // mousedown would blur the input first; keep focus in the field.
      onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
      onClick: () => choose(option),
    };

    if (option.kind === "category") {
      const Icon = CATEGORY_ICONS[option.category.icon] ?? Wrench;
      const count = pluralize(option.category.providerCount, "verified ustad");
      return (
        <div key={option.id} {...common} className={`${rowBase} ${rowState(active)}`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF6F0] text-[#0A5C2E] dark:bg-[#1FA971]/15 dark:text-[#5FD9A3]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="truncate text-[15px] font-semibold text-[#151515] dark:text-[#F2F7F4]">
                {option.category.name}
              </span>
              {option.category.nameUrdu && (
                <span lang="ur" dir="rtl" className="truncate font-urdu text-sm text-[#5B736C] dark:text-[#9DB3AB]">
                  {option.category.nameUrdu}
                </span>
              )}
            </span>
            <span className="block text-xs text-[#4A625C] dark:text-[#9DB3AB]">{count}</span>
          </span>
          <ArrowRight
            className={`h-4 w-4 shrink-0 text-[#0A5C2E] transition-opacity rtl:-scale-x-100 dark:text-[#5FD9A3] ${active ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
        </div>
      );
    }

    if (option.section === "popular") {
      const Icon = option.icon ?? Search;
      return (
        <div key={option.id} {...common} className={`${rowBase} ${rowState(active)}`}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF6F0] text-[#0F5C4D] dark:bg-[#1FA971]/15 dark:text-[#5FD9A3]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#2F4A44] dark:text-[#D3E2DC]">{option.query}</span>
          <Sparkles
            className={`h-4 w-4 shrink-0 text-[#1FA971] transition-opacity ${active ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
        </div>
      );
    }

    // "Ask KaamSaathi AI" row
    return (
      <div key={option.id} {...common} className={`${rowBase} ${rowState(active)}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F5C4D] to-[#1FA971] text-white shadow-[0_8px_18px_-10px_rgba(15,92,77,0.9)]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-[#0F5C4D] dark:text-[#5FD9A3]">Ask KaamSaathi AI</span>
          <span className="block truncate text-xs text-[#4A625C] dark:text-[#9DB3AB]">
            Diagnose &ldquo;{option.query}&rdquo; and match verified ustads
          </span>
        </span>
        <CornerDownLeft
          className={`h-4 w-4 shrink-0 text-[#0F5C4D] transition-opacity rtl:-scale-x-100 dark:text-[#5FD9A3] ${active ? "opacity-100" : "opacity-0"}`}
          aria-hidden="true"
        />
      </div>
    );
  };

  const sectionTitle = "px-3 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A625C] dark:text-[#9DB3AB]";
  const indexed = options.map((option, index) => ({ option, index }));
  const section = (name: Option["section"]) => indexed.filter(({ option }) => option.section === name);
  const popular = section("popular");
  const browse = section("browse");
  const ask = section("ask");
  const matches = section("matches");
  const askFirst = options[0]?.section === "ask";

  return (
    <div className="fixed inset-0 z-[100] flex sm:items-start sm:justify-center sm:px-4 sm:pt-[9vh]">
      {/* Backdrop: clicking outside the panel closes the search */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#06140C]/55 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search services"
        className="relative flex h-full w-full flex-col bg-white dark:bg-[#111F18] sm:h-auto sm:max-h-[82vh] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-[#DCE7E2] sm:shadow-[0_30px_80px_-30px_rgba(6,20,12,0.6)] dark:sm:border-[#24382E]"
      >
        {/* ── Search field ── */}
        <div className="flex items-center gap-2 border-b border-[#E6EEEA] px-3 py-3 dark:border-[#24382E] sm:px-4">
          <Search className="ms-1 h-5 w-5 shrink-0 text-[#0F5C4D] dark:text-[#5FD9A3]" aria-hidden="true" />
          <label htmlFor={`${baseId}-input`} className="sr-only">
            Search services
          </label>
          <input
            ref={inputRef}
            id={`${baseId}-input`}
            type="text"
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={options[activeIndex]?.id}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Describe your problem… (English, Urdu, Pashto, Roman Urdu)"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-12 min-w-0 flex-1 bg-transparent text-base font-medium text-[#0B2E27] placeholder:text-[#6B817A] focus:outline-none dark:text-[#F2F7F4] dark:placeholder:text-[#7F978F] sm:text-[17px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5B736C] transition-colors hover:bg-[#0F5C4D]/10 hover:text-[#0B2E27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FA971] dark:text-[#9DB3AB] dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {speechSupported && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-label={isListening ? "Stop listening" : "Speak your problem"}
              aria-pressed={isListening}
              className={`relative flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A524] ${
                isListening
                  ? "bg-red-500 text-white"
                  : "bg-[#EEF7F3] text-[#0F5C4D] hover:bg-[#E0F1E9] dark:bg-[#1FA971]/10 dark:text-[#5FD9A3] dark:hover:bg-[#1FA971]/20"
              }`}
            >
              {isListening && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-2xl bg-red-400/50" />}
              {isListening ? (
                <MicOff className="relative h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="relative h-4 w-4" aria-hidden="true" />
              )}
              <span className="relative hidden sm:inline">{isListening ? "Listening…" : "Voice"}</span>
            </button>
          )}
          <span aria-hidden="true" className="mx-0.5 h-7 w-px shrink-0 bg-[#E1EBE6] dark:bg-[#26413A]" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0F3D24] transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] dark:text-gray-100 dark:hover:bg-green-950/40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* ── Results ── */}
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={trimmed ? "Search suggestions" : "Popular searches and services"}
          className="flex-1 overflow-y-auto overscroll-contain px-2 pb-3 sm:px-3"
        >
          {!trimmed ? (
            <>
              <div role="group" aria-labelledby={`${baseId}-popular`}>
                <p id={`${baseId}-popular`} className={`${sectionTitle} flex items-center gap-1.5`}>
                  <TrendingUp className="h-3.5 w-3.5 text-[#F5A524]" aria-hidden="true" />
                  Popular searches
                </p>
                <div className="grid gap-0.5 sm:grid-cols-2">{popular.map(({ option, index }) => renderOption(option, index))}</div>
              </div>
              <div role="group" aria-labelledby={`${baseId}-browse`}>
                <p id={`${baseId}-browse`} className={sectionTitle}>
                  Services
                </p>
                {catalog ? (
                  <div className="grid gap-0.5 sm:grid-cols-2">{browse.map(({ option, index }) => renderOption(option, index))}</div>
                ) : (
                  <p className="px-3 py-2 text-sm text-[#4A625C] dark:text-[#9DB3AB]">
                    {catalogError ? "Services could not be loaded. Ask KaamSaathi AI instead." : "Loading services…"}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              {askFirst && <div className="pt-2">{ask.map(({ option, index }) => renderOption(option, index))}</div>}
              {matches.length > 0 && (
                <div role="group" aria-labelledby={`${baseId}-matches`}>
                  <p id={`${baseId}-matches`} className={sectionTitle}>
                    Services
                  </p>
                  {matches.map(({ option, index }) => renderOption(option, index))}
                </div>
              )}
              {!askFirst && (
                <div className="mt-1 border-t border-[#EEF3F0] pt-2 dark:border-[#1D3027]">
                  {ask.map(({ option, index }) => renderOption(option, index))}
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Keyboard hints (keyboard-sized screens) ── */}
        <div className="hidden items-center justify-between gap-3 border-t border-[#E6EEEA] px-5 py-2.5 text-xs text-[#4A625C] dark:border-[#24382E] dark:text-[#9DB3AB] sm:flex">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              to move
            </span>
            <span className="flex items-center gap-1">
              <Kbd>Enter</Kbd>
              to open
            </span>
            <span className="flex items-center gap-1">
              <Kbd>Esc</Kbd>
              to close
            </span>
          </span>
          <span className="flex items-center gap-1 font-semibold text-[#0F5C4D] dark:text-[#5FD9A3]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            KaamSaathi AI
          </span>
        </div>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded-md border border-[#D5E3DD] bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-[#3A524C] shadow-[0_1px_0_#D5E3DD] dark:border-[#26413A] dark:bg-[#0F1F1A] dark:text-[#B5CBC3] dark:shadow-none">
      {children}
    </kbd>
  );
}

export default SearchOverlay;
