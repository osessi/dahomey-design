"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { illustrationHref } from "@/lib/item-pages/hrefs";
import { Segmented } from "@/components/home/segmented";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { filterIllustrations, illuCounts, type IlluFilter } from "@/lib/illustrations/filter";
import { ILLU_STYLES, isIlluStyle, type IlluStyle } from "@/lib/illustrations/styles";
import { ILLU_LIBRARIES, ILLU_SUBJECTS, ILLU_SUBJECT_LABELS, LIBRARIES, type IlluIndexEntry, type IlluLibraryId, type IlluSubject } from "@/lib/illustrations/types";
import { cn } from "@/lib/utils";
import { IlluArt } from "./illu-art";
import { COLOR_OPTIONS, useIlluThemed } from "./illu-themed";
import "./illustrations.css";

export type IlluLook = { size: "s" | "m" | "l"; themed: boolean };
export const DEFAULT_LOOK: IlluLook = { size: "m", themed: false };

const SIZE_OPTIONS = [
  { value: "s", label: "S", title: "Petites cartes" },
  { value: "m", label: "M", title: "Cartes moyennes" },
  { value: "l", label: "L", title: "Grandes cartes" },
] as const;

const GRID: Record<IlluLook["size"], string> = {
  s: "grid-cols-[repeat(auto-fill,minmax(112px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]",
  m: "grid-cols-[repeat(auto-fill,minmax(150px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(210px,1fr))]",
  l: "grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))]",
};

const STYLE_OPTIONS = [
  { value: "all", label: "Tous les styles" },
  ...(Object.keys(ILLU_STYLES) as IlluStyle[]).map((st) => ({ value: st, label: ILLU_STYLES[st].label })),
] as { value: IlluStyle | "all"; label: string }[];

const isLib = (v: string | null): v is IlluLibraryId => !!v && (ILLU_LIBRARIES as readonly string[]).includes(v);
const isSubject = (v: string | null): v is IlluSubject => !!v && (ILLU_SUBJECTS as readonly string[]).includes(v);

const rowClass = cn(
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
  "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground",
);

/** The illustration catalogue: libraries and subjects, search, a grid of the original drawings, the dock and the detail panel. */
export function IlluCatalogue({ entries }: { entries: IlluIndexEntry[] }) {
  const [filter, setFilter] = useState<IlluFilter>({ lib: "all", subject: "all", query: "" });
  const [size, setSize] = useState<IlluLook["size"]>(DEFAULT_LOOK.size);
  const [themed, setThemed] = useIlluThemed();
  const look: IlluLook = { size, themed };
  const router = useRouter();
  const query = useDeferredValue(filter.query);
  // `?style=<id>` (the sidebar's rows) narrows the catalogue to one drawing style.
  const [style, setStyle] = useState<IlluStyle | "all">("all");
  const pool = useMemo(() => (style === "all" ? entries : entries.filter((e) => (ILLU_STYLES[style].libs as readonly string[]).includes(e.lib))), [entries, style]);
  const pickStyle = (next: IlluStyle | "all") => {
    setStyle(next);
    setFilter((f) => ({ ...f, lib: "all" }));
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("style");
    else url.searchParams.set("style", next);
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("dh:search"));
  };

  // `?bibliotheque=`, `?sujet=` and `?q=` once the page is up (it is static); `?illustration=<lib>-<slug>`,
  // from links shared before the illustration pages, goes to that illustration's page.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lib = params.get("bibliotheque");
    const subject = params.get("sujet");
    const file = params.get("illustration");
    const wantedStyle = params.get("style");
    const frame = requestAnimationFrame(() => {
      if (isIlluStyle(wantedStyle)) setStyle(wantedStyle);
      setFilter({ lib: isLib(lib) ? lib : "all", subject: isSubject(subject) ? subject : "all", query: params.get("q") ?? "" });
      if (file && entries.some((e) => e.file === file)) router.replace(illustrationHref(file));
    });
    return () => cancelAnimationFrame(frame);
  }, [entries, router]);

  const set = (patch: Partial<IlluFilter>) => setFilter((f) => ({ ...f, ...patch }));
  const deferred = useMemo(() => ({ ...filter, query }), [filter, query]);
  const shown = useMemo(() => filterIllustrations(pool, deferred), [pool, deferred]);
  const counts = useMemo(() => illuCounts(pool, deferred), [pool, deferred]);
  const total = counts.libs.reduce((n, c) => n + c.count, 0);
  const recolorable = entries.filter((e) => e.accents?.length).length;

  const summary = [filter.lib === "all" ? "Toutes" : LIBRARIES[filter.lib].name, filter.subject === "all" ? null : ILLU_SUBJECT_LABELS[filter.subject]].filter(Boolean).join(" · ");

  const panel = (
    <CollectionPanel title="Bibliothèques" summary={summary}>
      <ul className="grid gap-px" aria-label="Bibliothèques">
        {[{ id: "all" as const, count: total }, ...counts.libs].map((c) => (
          <li key={c.id}>
            <button type="button" aria-pressed={filter.lib === c.id} data-testid={`illu-lib-${c.id}`} onClick={() => set({ lib: c.id })} className={rowClass}>
              <span className="min-w-0 flex-1 truncate">{c.id === "all" ? "Toutes" : LIBRARIES[c.id].name}</span>
              <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mt-4 mb-1 px-2.5 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">Sujets</h3>
      <ul className="grid gap-px" aria-label="Sujets">
        {[{ id: "all" as const, count: counts.subjects.reduce((n, c) => n + c.count, 0) }, ...counts.subjects].map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={filter.subject === c.id}
              data-testid={`illu-subject-${c.id}`}
              onClick={() => set({ subject: c.id })}
              className={rowClass}
            >
              <span className="min-w-0 flex-1 truncate">{c.id === "all" ? "Tous" : ILLU_SUBJECT_LABELS[c.id]}</span>
              <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 px-2.5 text-xs leading-relaxed text-muted-foreground">
        Dessins originaux d&apos;Open Peeps, Open Doodles, Humaaans (Pablo Stanley, CC0) et IRA Design (Creative Tim, MIT). Avis complets dans
        THIRD_PARTY.md.
      </p>
    </CollectionPanel>
  );

  return (
    <CatalogLayout className="illu-page" panel={panel}>
      <header className="mb-6 grid gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Illustrations libres</h1>
          <p className="mt-1.5 max-w-[640px] text-muted-foreground">
            {entries.length} illustrations d&apos;illustrateurs, telles qu&apos;ils les ont dessinées : personnages, scènes, objets et décors, sous
            licence libre. Copie-les en SVG ou en React, télécharge-les en PNG, ou installe-les avec la ligne de commande.
          </p>
        </div>
        <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[360px]">
          <span className="sr-only">Rechercher une illustration</span>
          <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={filter.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Rechercher : lecture, chien, chair, bureau…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
          />
        </label>
        <div className="-mx-1 overflow-x-auto px-1">
          <Segmented label="Style" options={STYLE_OPTIONS} value={style} onChange={pickStyle} className="w-max" />
        </div>
      </header>

      <p className="sr-only" aria-live="polite">
        {shown.length} illustrations affichées
      </p>
      {shown.length === 0 ? (
        <p className="rounded-xl bg-surface-1 p-10 text-center text-muted-foreground">Aucune illustration ne correspond à cette recherche.</p>
      ) : (
        <ul className={cn("grid gap-2.5", GRID[look.size])} data-testid="illu-grid">
          {shown.map((entry) => (
            <li key={entry.file} data-testid="illu-card" data-file={entry.file}>
              <Link
                href={illustrationHref(entry.file)}
                className="group grid w-full grid-cols-[minmax(0,1fr)] rounded-xl bg-surface-1 p-1.5 text-left outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-lg illu-paper">
                  <IlluArt entry={entry} themed={look.themed} className="absolute inset-3 size-[calc(100%-1.5rem)]" />
                </span>
                <span className="flex min-w-0 items-center justify-between gap-2 px-2 pt-1.5 pb-1 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {entry.title}
                    <span className="sr-only"> : ouvrir</span>
                  </span>
                  <span aria-hidden className="max-w-[50%] truncate text-[11px] text-(--faint) max-sm:hidden">
                    {LIBRARIES[entry.lib].name}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="pointer-events-none sticky bottom-3 z-30 mt-8 flex justify-center">
        <div
          role="group"
          aria-label="Affichage des illustrations"
          data-testid="illu-dock"
          className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-[14px] bg-(--panel) p-1.5"
        >
          <Segmented label="Taille des cartes" options={SIZE_OPTIONS} value={look.size} onChange={setSize} mono className="shrink-0" />
          {recolorable > 0 && (
            <Segmented
              label="Couleurs"
              options={COLOR_OPTIONS}
              value={look.themed ? "theme" : "original"}
              onChange={(v) => setThemed(v === "theme")}
              className="shrink-0 whitespace-nowrap"
            />
          )}
        </div>
      </div>

    </CatalogLayout>
  );
}
