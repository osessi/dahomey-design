"use client";

/**
 * Typewriter Search Hero, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TypewriterHeroTheme = "dark" | "light";

export interface SearchSuggestion {
  title: string;
  /** Second line, e.g. a place or a price. */
  meta?: string;
  href?: string;
}

export interface TypewriterSearchHeroProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title" | "onSelect"
> {
  theme?: TypewriterHeroTheme;
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Phrases the search box types out, one after another. */
  phrases?: string[];
  /** Word typed before each phrase, e.g. "Find". */
  prefix?: string;
  /** Matches shown under the box as people type. */
  suggestions?: SearchSuggestion[];
  /** Quick searches under the box. */
  chips?: string[];
  /** Small facts along the bottom. */
  stats?: { value: string; label: string }[];
  /** Milliseconds per typed letter. */
  speed?: number;
  /** Height from tablet width up, in px. */
  minHeight?: number;
  onSearch?: (query: string) => void;
  onSelect?: (suggestion: SearchSuggestion) => void;
}

const PALETTES = {
  dark: {
    bg: "var(--background)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 60%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 36%, transparent)",
    border: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    field: "var(--surface-2)",
    list: "var(--surface-2)",
    hover: "color-mix(in srgb, var(--foreground) 7%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 32%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    mark: "var(--foreground)",
    shadow: "var(--foreground) 90%, transparent)",
    halo: "color-mix(in srgb, var(--foreground) 7.5%, transparent)",
  },
  light: {
    bg: "var(--surface-2)",
    text: "var(--foreground)",
    sub: "color-mix(in srgb, var(--foreground) 62%, transparent)",
    faint: "color-mix(in srgb, var(--foreground) 40%, transparent)",
    border: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    field: "var(--surface-1)",
    list: "var(--surface-1)",
    hover: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    ring: "color-mix(in srgb, var(--foreground) 30%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--surface-2)",
    mark: "var(--foreground)",
    shadow: "var(--primary) 40%, transparent)",
    halo: "color-mix(in srgb, var(--foreground) 7%, transparent)",
  },
};

const DEFAULT_PHRASES = [
  "a cabin with a sauna near Bergen",
  "a quiet flat in old Lisbon",
  "a stone house above Kaş",
  "somewhere with a long table for twelve",
];

const DEFAULT_SUGGESTIONS: SearchSuggestion[] = [
  { title: "Fjord cabin with sauna", meta: "Bergen, Norway · €184 a night" },
  { title: "Forest cabin, wood stove", meta: "Dalarna, Sweden · €126 a night" },
  { title: "Tiled flat in Alfama", meta: "Lisbon, Portugal · €98 a night" },
  {
    title: "Rooftop flat near the river",
    meta: "Porto, Portugal · €112 a night",
  },
  { title: "Stone house with sea view", meta: "Kaş, Türkiye · €140 a night" },
  {
    title: "Olive farm with a long table",
    meta: "Puglia, Italy · €310 a night",
  },
  { title: "Lake house for twelve", meta: "Bled, Slovenia · €420 a night" },
];

const DEFAULT_CHIPS = ["Sauna", "Sea view", "Sleeps 12", "Pets welcome"];

const DEFAULT_STATS = [
  { value: "12,400", label: "homes" },
  { value: "86", label: "countries" },
  { value: "4.9", label: "average stay" },
];

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function matches(item: SearchSuggestion, query: string) {
  const hay = `${item.title} ${item.meta ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

/** The title with the typed words picked out. */
function Highlight({
  text,
  query,
  color,
}: {
  text: string;
  query: string;
  color: string;
}) {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return <>{text}</>;
  const safe = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${safe.join("|")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold" style={{ color }}>
            {part}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

export function TypewriterSearchHero({
  theme: themeProp,
  eyebrow = "Homes worth the trip",
  title = "Tell us where you'd rather be",
  description = "Describe it the way you would to a friend. We'll find the place.",
  phrases = DEFAULT_PHRASES,
  prefix = "Find",
  suggestions = DEFAULT_SUGGESTIONS,
  chips = DEFAULT_CHIPS,
  stats = DEFAULT_STATS,
  speed = 46,
  minHeight = 720,
  onSearch,
  onSelect,
  className,
  style,
  ...props
}: TypewriterSearchHeroProps) {
  const theme = useMode(themeProp);
  const pal = PALETTES[theme];
  const reduce = useReducedMotion();
  const listId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const [typed, setTyped] = React.useState("");

  const results = React.useMemo(
    () =>
      query.trim()
        ? suggestions.filter((s) => matches(s, query)).slice(0, 5)
        : suggestions.slice(0, 4),
    [query, suggestions],
  );
  const open = focused;
  const idle = !focused && !query;

  // Type a phrase, wait, delete it, move on. Everything stops as soon as someone is using the box.
  React.useEffect(() => {
    if (!idle || reduce || !phrases.length) return;
    let phrase = 0;
    let length = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const text = phrases[phrase % phrases.length];
      if (deleting) {
        length -= 1;
        setTyped(text.slice(0, length));
        if (length === 0) {
          deleting = false;
          phrase += 1;
          timer = window.setTimeout(tick, 320);
        } else timer = window.setTimeout(tick, speed * 0.42);
      } else {
        length += 1;
        setTyped(text.slice(0, length));
        if (length === text.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1700);
        } else {
          timer = window.setTimeout(
            tick,
            speed * (0.7 + ((length * 7) % 5) / 6),
          );
        }
      }
    };
    timer = window.setTimeout(tick, 420);
    return () => window.clearTimeout(timer);
  }, [idle, reduce, phrases, speed]);

  const submit = (text: string) => {
    if (text.trim()) onSearch?.(text.trim());
  };
  const choose = (item: SearchSuggestion) => {
    setQuery(item.title);
    setActive(-1);
    inputRef.current?.blur();
    onSelect?.(item);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const dir = e.key === "ArrowDown" ? 1 : -1;
      setActive(
        (i) =>
          (i + dir + results.length + (i < 0 && dir < 0 ? 1 : 0)) %
          results.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && results[active]) choose(results[active]);
      else {
        submit(query);
        inputRef.current?.blur();
      }
    } else if (e.key === "Escape") {
      inputRef.current?.blur();
    }
  };

  const shown = reduce ? phrases[0] : typed;
  return (
    <section
      className={cn("@container relative w-full", className)}
      style={
        {
          "--h": `${minHeight}px`,
          background: pal.bg,
          color: pal.text,
          fontFamily: "var(--font-sans)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className="relative flex min-h-[620px] flex-col items-center justify-center px-5 pt-14 pb-24 @[640px]:min-h-[var(--h)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {[420, 660, 900, 1140].map((d) => (
            <span
              key={d}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                width: d,
                height: d,
                boxShadow: `inset 0 0 0 1px ${pal.halo}`,
              }}
            />
          ))}
        </div>

        <div className="relative flex w-full max-w-[680px] flex-col items-center text-center">
          <p
            className="m-0 text-[13.5px] font-medium"
            style={{ color: pal.sub }}
          >
            {eyebrow}
          </p>
          <h1 className="m-0 mt-3 max-w-[15ch] text-[42px] leading-[1.02] font-medium tracking-[-0.035em] @[640px]:text-[64px]">
            {title}
          </h1>
          <p
            className="m-0 mt-4 max-w-[44ch] text-[15.5px] leading-snug"
            style={{ color: pal.sub }}
          >
            {description}
          </p>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="relative z-20 mt-8 w-full text-left"
          >
            <div
              className="flex h-[60px] items-center gap-3 rounded-xl pr-2 pl-5 transition-shadow"
              style={{
                background: pal.field,
                boxShadow: `inset 0 0 0 1px ${focused ? pal.ring : pal.border}, ${pal.shadow}`,
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                aria-hidden="true"
                className="shrink-0"
                style={{ color: pal.faint }}
              >
                <circle cx="8" cy="8" r="5.6" />
                <path d="m12.4 12.4 3.6 3.6" />
              </svg>
              <div className="relative h-full min-w-0 flex-1">
                <input
                  ref={inputRef}
                  value={query}
                  role="combobox"
                  aria-label={title}
                  aria-expanded={open}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    active >= 0 ? `${listId}-${active}` : undefined
                  }
                  autoComplete="off"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(-1);
                  }}
                  onFocus={() => setFocused(true)}
                  onBlur={() => {
                    setFocused(false);
                    setActive(-1);
                  }}
                  onKeyDown={onKeyDown}
                  className="absolute inset-0 w-full bg-transparent text-[16px] outline-none"
                  style={{ color: pal.text }}
                />
                {!query && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-[16px] whitespace-nowrap"
                    style={{ color: pal.sub }}
                  >
                    {focused ? (
                      "Describe your place"
                    ) : (
                      <>
                        {prefix} {shown}
                        <span
                          className="ml-px inline-block h-[1.15em] w-[1.5px]"
                          style={{ background: pal.text }}
                        />
                      </>
                    )}
                  </span>
                )}
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => submit(query)}
                className="h-11 shrink-0 cursor-pointer rounded-xl px-5 text-[14px] font-semibold transition-opacity hover:opacity-85"
                style={{ background: pal.btn, color: pal.btnText }}
              >
                Search
              </button>
            </div>

            {/* Laid over the page, so opening it never moves anything underneath. */}
            <div
              id={listId}
              role="listbox"
              aria-label="Suggestions"
              hidden={!open}
              className="absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-xl p-1.5"
              style={{
                background: pal.list,
                boxShadow: `inset 0 0 0 1px ${pal.border}, ${pal.shadow}`,
              }}
            >
              {results.length === 0 ? (
                <p
                  className="m-0 px-3 py-3 text-[13.5px]"
                  style={{ color: pal.sub }}
                >
                  Nothing close yet. Press Enter to search everything.
                </p>
              ) : (
                results.map((item, i) => (
                  <a
                    key={item.title}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    href={item.href}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(item)}
                    className="block cursor-pointer rounded-xl px-3 py-2 no-underline"
                    style={{
                      background: i === active ? pal.hover : "transparent",
                      color: pal.sub,
                    }}
                  >
                    <span className="block text-[14.5px]">
                      <Highlight
                        text={item.title}
                        query={query}
                        color={pal.mark}
                      />
                    </span>
                    {item.meta && (
                      <span
                        className="block text-[12.5px]"
                        style={{ color: pal.faint }}
                      >
                        {item.meta}
                      </span>
                    )}
                  </a>
                ))
              )}
            </div>
          </form>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    setActive(-1);
                    inputRef.current?.focus();
                  }}
                  className="h-8 cursor-pointer rounded-full px-3.5 text-[13px] font-medium transition-opacity hover:opacity-75"
                  style={{ background: pal.chip, color: pal.sub }}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>

        {stats.length > 0 && (
          <dl className="absolute inset-x-0 bottom-7 m-0 flex justify-center gap-8 @[640px]:gap-14">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-1.5">
                <dd className="m-0 text-[14px] font-semibold tabular-nums">
                  {s.value}
                </dd>
                <dt className="text-[13px]" style={{ color: pal.faint }}>
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
