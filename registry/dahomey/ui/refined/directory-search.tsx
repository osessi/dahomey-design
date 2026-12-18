"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { facetCounts, matchRanges, searchEntries, toCsv, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Initials } from "@/components/dahomey/refined/refined-ui";

export type DirectoryEntry = {
  id: string;
  name: string;
  /** What they do: « Formatrice en comptabilité ». */
  role: string;
  org?: string;
  city?: string;
  /** The facet the first filter reads (a region, a field). */
  group?: string;
  tags?: string[];
  email?: string;
  phone?: string;
  href?: string;
};

const TEXT = {
  fr: {
    search: "Rechercher",
    placeholder: "Nom, métier, ville…",
    all: "Toutes",
    results: (n: number, total: number) => (n === total ? `${total} fiches` : `${n} sur ${total} fiches`),
    none: "Aucune fiche ne correspond.",
    clear: "Effacer la recherche",
    reset: "Tout effacer",
    export: "Exporter en CSV",
    exported: (n: number) => `${n} fiches exportées`,
    columns: ["Nom", "Métier", "Structure", "Ville", "Groupe", "Étiquettes", "E-mail", "Téléphone"],
    contact: "Écrire à",
    tag: "Étiquette",
    allTags: "Toutes les étiquettes",
  },
  en: {
    search: "Search",
    placeholder: "Name, trade, city…",
    all: "All",
    results: (n: number, total: number) => (n === total ? `${total} entries` : `${n} of ${total} entries`),
    none: "No entry matches.",
    clear: "Clear the search",
    reset: "Clear all",
    export: "Export as CSV",
    exported: (n: number) => `${n} entries exported`,
    columns: ["Name", "Role", "Organisation", "City", "Group", "Tags", "Email", "Phone"],
    contact: "Email",
    tag: "Tag",
    allTags: "All tags",
  },
};

function Highlight({ text, query }: { text: string; query: string }) {
  const ranges = matchRanges(text, query);
  if (!ranges.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  ranges.forEach(([a, b], i) => {
    if (a > at) out.push(text.slice(at, a));
    out.push(
      <mark key={i} className="rounded-[3px] bg-[color-mix(in_srgb,var(--primary)_22%,transparent)] px-px text-foreground">
        {text.slice(a, b)}
      </mark>,
    );
    at = b;
  });
  if (at < text.length) out.push(text.slice(at));
  return <>{out}</>;
}

/**
 * A searchable directory: one field that matches every word against names, trades, places and
 * tags (accents and case ignored) with the matches marked, a row of group chips with their
 * counts, a tag filter, and an export of exactly what is shown as CSV (UTF-8, opens in a
 * spreadsheet). The count of results is announced as it changes.
 */
export function DirectorySearch({
  entries,
  groupLabel = "Région",
  fileName = "annuaire.csv",
  locale = "fr",
  onExport,
  className,
}: {
  entries: DirectoryEntry[];
  /** The name of the `group` facet. */
  groupLabel?: string;
  fileName?: string;
  locale?: Locale;
  /** Called with the CSV text; the file is downloaded too unless you return false. */
  onExport?: (csv: string, rows: DirectoryEntry[]) => void | false;
  className?: string;
}) {
  const t = TEXT[locale];
  const ids = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [tag, setTag] = React.useState("");
  const [announce, setAnnounce] = React.useState("");

  const results = searchEntries(entries, query, ["name", "role", "org", "city", "tags"], { group, tags: tag } as Partial<Record<keyof DirectoryEntry, string>>);
  const groups = facetCounts(entries, "group");
  const tags = facetCounts(entries, "tags");

  const exportCsv = () => {
    const rows = [t.columns, ...results.map((e) => [e.name, e.role, e.org, e.city, e.group, e.tags?.join(" | "), e.email, e.phone])];
    const csv = toCsv(rows);
    setAnnounce(t.exported(results.length));
    if (onExport?.(csv, results) === false) return;
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section aria-label={t.search} className={cn("@container grid gap-4 text-foreground", className)}>
      <div className="grid gap-2 @[40rem]:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label htmlFor={`${ids}-q`} className="sr-only">
          {t.search}
        </label>
        <div className="relative">
          <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <input
            ref={input}
            id={`${ids}-q`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            autoComplete="off"
            className={cn("h-10 w-full rounded-lg bg-[var(--surface-1,var(--card))] pr-9 pl-9 text-[14px] placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden", FOCUS)}
          />
          {query ? (
            <button
              type="button"
              aria-label={t.clear}
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              className={cn("absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground", FOCUS)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>
        <label className="relative">
          <span className="sr-only">{t.tag}</span>
          <select value={tag} onChange={(e) => setTag(e.target.value)} className={cn("h-10 w-full appearance-none rounded-lg bg-[var(--surface-1,var(--card))] pr-8 pl-3 text-[13.5px]", FOCUS)}>
            <option value="">{t.allTags}</option>
            {tags.map((x) => (
              <option key={x.value} value={x.value}>
                {x.value} ({x.count})
              </option>
            ))}
          </select>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 text-muted-foreground">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </label>
        <button type="button" onClick={exportCsv} disabled={!results.length} className={cn("flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-3.5 text-[13.5px] font-medium hover:bg-[var(--surface-3,var(--muted))] disabled:opacity-40", FOCUS)}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
            <path d="M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t.export}
        </button>
      </div>

      <div role="group" aria-label={groupLabel} className="flex flex-wrap gap-1.5">
        {[{ value: "", count: entries.length }, ...groups].map((g) => (
          <button
            key={g.value || "all"}
            type="button"
            aria-pressed={group === g.value}
            onClick={() => setGroup(g.value)}
            className={cn("flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] transition-colors", group === g.value ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}
          >
            {g.value || t.all}
            <span className="font-mono text-[10.5px] tabular-nums opacity-70">{g.count}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pb-2">
        <p aria-live="polite" className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
          {t.results(results.length, entries.length)}
        </p>
        {query || group || tag ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setGroup("");
              setTag("");
            }}
            className={cn("rounded text-[12px] text-muted-foreground underline underline-offset-2 hover:text-foreground", FOCUS)}
          >
            {t.reset}
          </button>
        ) : null}
      </div>

      {results.length ? (
        <ul className="grid overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] @[44rem]:grid-cols-2">
          {results.map((e) => (
            <li key={e.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-4 py-3.5 shadow-[1px_0_0_color-mix(in_srgb,var(--foreground)_8%,transparent),0_1px_0_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
              <Initials name={e.name} size={34} />
              <div className="grid min-w-0 gap-0.5">
                <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">
                  {e.href ? (
                    <a href={e.href} className={cn("rounded hover:underline", FOCUS)}>
                      <Highlight text={e.name} query={query} />
                    </a>
                  ) : (
                    <Highlight text={e.name} query={query} />
                  )}
                </p>
                <p className="truncate text-[13px] text-muted-foreground">
                  <Highlight text={e.role} query={query} />
                  {e.org ? (
                    <>
                      {" · "}
                      <Highlight text={e.org} query={query} />
                    </>
                  ) : null}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-muted-foreground">
                  {e.city ? (
                    <span className="flex items-center gap-1">
                      <span aria-hidden="true" className="size-1 rotate-45 bg-primary" />
                      <Highlight text={e.city} query={query} />
                    </span>
                  ) : null}
                  {e.tags?.map((x) => (
                    <span key={x} className="rounded bg-[var(--surface-2,var(--muted))] px-1.5 py-px">
                      <Highlight text={x} query={query} />
                    </span>
                  ))}
                </p>
              </div>
              {e.email ? (
                <a href={`mailto:${e.email}`} aria-label={`${t.contact} ${e.name}`} className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                    <path d="M2.5 4.5h11v7h-11zM2.5 4.5L8 9l5.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                  </svg>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-[var(--surface-1,var(--card))] px-4 py-10 text-center text-[13.5px] text-muted-foreground">{t.none}</p>
      )}
      <p role="status" className="sr-only">
        {announce}
      </p>
    </section>
  );
}
