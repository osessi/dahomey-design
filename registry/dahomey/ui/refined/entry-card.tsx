"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";
import { rankEntries, splitMatch } from "@/components/dahomey/refined/screens-core";

export type Entry = {
  id: string;
  /** The word or phrase. */
  term: string;
  /** How it is said: « fi.lɛ », or a respelling. */
  pronunciation?: string;
  /** Its class: « n. m. », « verbe ». */
  kind?: string;
  /** The meanings, in order. */
  senses: { text: string; example?: string; note?: string }[];
  /** Other entries to jump to, by id. */
  related?: string[];
  /** Where the word comes from, one line. */
  origin?: string;
};

const TEXT = {
  fr: {
    search: "Chercher un mot",
    placeholder: "Chercher…",
    none: (q: string) => `Aucun mot pour « ${q} »`,
    results: (n: number) => (n === 1 ? "1 résultat" : `${n} résultats`),
    see: "Voir aussi",
    origin: "Origine",
    clear: "Effacer",
  },
  en: {
    search: "Search a word",
    placeholder: "Search…",
    none: (q: string) => `No word for “${q}”`,
    results: (n: number) => (n === 1 ? "1 result" : `${n} results`),
    see: "See also",
    origin: "Origin",
    clear: "Clear",
  },
};

/**
 * A dictionary or glossary entry: the term large, how it is said in mono, its class, the
 * numbered senses with their examples, the origin and links to related entries. When the entry
 * changes, the new one rises in (not under prefers-reduced-motion) and the term takes the focus
 * if asked, so a reader who chose a related word lands on it.
 */
export function EntryCard({
  entry,
  entries = [],
  onSelect,
  focusOnChange = false,
  locale = "fr",
  className,
}: {
  entry: Entry;
  /** All entries, to name the related ones. */
  entries?: Entry[];
  onSelect?: (id: string) => void;
  /** Move the focus to the term when the entry changes (after a related link). */
  focusOnChange?: boolean;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const ref = React.useRef<HTMLElement>(null);
  const headRef = React.useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotionPref();
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!reduced)
      ref.current?.animate?.(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 320, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
      );
    if (focusOnChange) headRef.current?.focus();
  }, [entry.id, reduced, focusOnChange]);

  const related = (entry.related ?? []).map((id) => entries.find((e) => e.id === id)).filter((e): e is Entry => Boolean(e));

  return (
    <article ref={ref} aria-labelledby={`entry-${entry.id}`} className={cn("rounded-xl bg-[var(--surface-1,var(--card))] p-5 sm:p-7", className)}>
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 id={`entry-${entry.id}`} ref={headRef} tabIndex={-1} className="text-[30px] leading-none font-semibold tracking-[-0.035em] outline-none sm:text-[38px]">
          {entry.term}
        </h3>
        {entry.pronunciation ? <span className="font-mono text-[13px] text-muted-foreground">/{entry.pronunciation}/</span> : null}
        {entry.kind ? (
          <span className="font-mono text-[11px] tracking-[0.06em] text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)] uppercase">{entry.kind}</span>
        ) : null}
      </header>
      <div className="mt-4 h-px bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]" />
      <ol className="mt-4 grid gap-4">
        {entry.senses.map((s, i) => (
          <li key={i} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-2">
            <span className="font-mono text-[12px] leading-6 text-muted-foreground tabular-nums">{i + 1}.</span>
            <div className="grid gap-1.5">
              <p className="text-[15px] leading-6">{s.text}</p>
              {s.example ? <p className="text-[14px] leading-relaxed text-muted-foreground italic">« {s.example} »</p> : null}
              {s.note ? <p className="font-mono text-[11px] text-muted-foreground">{s.note}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      {entry.origin || related.length ? (
        <dl className="mt-5 grid gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pt-4 text-[13px] sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-6">
          {entry.origin ? (
            <>
              <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase sm:leading-6">{t.origin}</dt>
              <dd className="leading-6">{entry.origin}</dd>
            </>
          ) : null}
          {related.length ? (
            <>
              <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase sm:leading-7">{t.see}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {related.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelect?.(r.id)}
                    className={cn("h-7 rounded-md bg-[var(--surface-2,var(--muted))] px-2.5 text-[13px] font-medium hover:bg-[var(--surface-3,var(--accent))]", FOCUS)}
                  >
                    {r.term}
                  </button>
                ))}
              </dd>
            </>
          ) : null}
        </dl>
      ) : null}
    </article>
  );
}

/**
 * The search field of a dictionary: it waits until typing pauses (`debounce` ms) before it
 * searches, accent-blind, ranks terms that start with the query first, highlights the match and
 * lists the results under the field. A combobox: arrows move through the results, Enter picks,
 * Escape closes then clears. The count of results is announced politely.
 */
export function EntrySearch({
  entries,
  onSelect,
  debounce = 200,
  limit = 8,
  locale = "fr",
  className,
}: {
  entries: Entry[];
  onSelect: (id: string) => void;
  debounce?: number;
  limit?: number;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const id = React.useId();
  const [value, setValue] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    if (value === query) return;
    const h = window.setTimeout(() => {
      setQuery(value);
      setActive(0);
    }, debounce);
    return () => window.clearTimeout(h);
  }, [value, query, debounce]);

  const results = React.useMemo(
    () =>
      rankEntries(
        entries,
        query,
        (e) => e.term,
        (e) => e.senses.map((s) => s.text).join(" "),
      ).slice(0, limit),
    [entries, query, limit],
  );
  const pending = value.trim() !== query.trim();
  const shown = open && query.trim().length > 0;

  const pick = (e: Entry) => {
    onSelect(e.id);
    setValue(e.term);
    setQuery(e.term);
    setOpen(false);
  };

  const onKey = (ev: React.KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (ev.key === "Enter" && shown && results[active]) {
      ev.preventDefault();
      pick(results[active]);
    } else if (ev.key === "Escape") {
      if (shown) setOpen(false);
      else {
        setValue("");
        setQuery("");
      }
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div className="flex h-11 items-center gap-2 rounded-xl bg-[var(--surface-1,var(--card))] px-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] focus-within:shadow-[inset_0_0_0_1.5px_var(--ring)]">
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 text-muted-foreground">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.4 10.4 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          role="combobox"
          aria-label={t.search}
          aria-expanded={shown && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={shown && results[active] ? `${id}-o-${results[active].id}` : undefined}
          value={value}
          placeholder={t.placeholder}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
        />
        {/* The wait before the search runs, as a hairline that empties. */}
        <span aria-hidden="true" className={cn("h-3 w-px bg-primary transition-opacity", pending ? "opacity-100" : "opacity-0")} />
        {value ? (
          <button
            type="button"
            aria-label={t.clear}
            onClick={() => {
              setValue("");
              setQuery("");
            }}
            className={cn("grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground", FOCUS)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={t.search}
        hidden={!shown || results.length === 0}
        className="absolute inset-x-0 top-[calc(100%+6px)] z-20 grid max-h-[320px] gap-px overflow-auto rounded-xl bg-[var(--popover,var(--card))] p-1 shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent),0_12px_32px_-12px_rgb(0_0_0/0.35)]"
      >
        {results.map((e, i) => (
          <li
            key={e.id}
            id={`${id}-o-${e.id}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(ev) => ev.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => pick(e)}
            className="grid cursor-pointer grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-baseline gap-3 rounded-lg px-3 py-2 aria-selected:bg-[var(--surface-2,var(--muted))]"
          >
            <span className="truncate text-[14px] font-medium">
              {splitMatch(e.term, query).map((p, k) =>
                p.match ? (
                  <mark
                    key={k}
                    className="bg-transparent text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)] underline decoration-primary decoration-1 underline-offset-[3px]"
                  >
                    {p.text}
                  </mark>
                ) : (
                  <React.Fragment key={k}>{p.text}</React.Fragment>
                ),
              )}
            </span>
            <span className="truncate text-[12.5px] text-muted-foreground">{e.senses[0]?.text}</span>
          </li>
        ))}
      </ul>
      {shown && !pending && results.length === 0 ? (
        <p className="absolute inset-x-0 top-[calc(100%+6px)] z-20 rounded-xl bg-[var(--popover,var(--card))] px-4 py-3 text-[13px] text-muted-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]">
          {t.none(query.trim())}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {shown && !pending ? (results.length ? t.results(results.length) : t.none(query.trim())) : ""}
      </p>
    </div>
  );
}
