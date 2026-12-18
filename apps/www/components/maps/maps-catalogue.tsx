"use client";

import * as React from "react";
import { CONTINENT_LABELS, type MapEntry, type MapThumb } from "@/lib/maps/types";
import { cn } from "@/lib/utils";
import { kindLine, MapPanel } from "./map-panel";

let thumbsPromise: Promise<Record<string, MapThumb>> | null = null;
const loadThumbs = () => {
  thumbsPromise ??= fetch("/maps/data/thumbs.json")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => {
      thumbsPromise = null;
      return {};
    });
  return thumbsPromise;
};

/** The outlines of the maps, loaded once when the first card comes near. */
function useThumbs(ref: React.RefObject<HTMLElement | null>) {
  const [thumbs, setThumbs] = React.useState<Record<string, MapThumb> | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const load = () => loadThumbs().then((t) => live && setThumbs(t));
    if (typeof IntersectionObserver === "undefined") {
      load();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        load();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [ref]);
  return thumbs;
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** World, continents, West Africa and every country, as cards that open the map's panel. */
export function MapsCatalogue({ maps }: { maps: MapEntry[] }) {
  const [open, setOpen] = React.useState<MapEntry | null>(null);
  const [query, setQuery] = React.useState("");
  const [continent, setContinent] = React.useState<string>("all");
  const top = React.useRef<HTMLDivElement>(null);
  const thumbs = useThumbs(top);

  // `?carte=<id>` opens that map's panel once the page is up.
  React.useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("carte");
    const entry = id ? maps.find((m) => m.id === id) : undefined;
    if (!entry) return;
    const frame = requestAnimationFrame(() => setOpen(entry));
    return () => cancelAnimationFrame(frame);
  }, [maps]);

  const world = maps.filter((m) => m.kind === "world");
  const continents = maps.filter((m) => m.kind === "continent");
  const region = maps.filter((m) => m.kind === "region");
  const countries = maps.filter((m) => m.kind === "country").sort((a, b) => a.name.localeCompare(b.name, "fr"));
  const q = fold(query.trim());
  const shown = countries.filter(
    (c) => (continent === "all" || c.continent === continent) && (!q || fold(c.name).includes(q) || fold(c.en ?? "").includes(q) || c.id === q),
  );
  const continentCounts = Object.keys(CONTINENT_LABELS)
    .map((id) => ({ id, count: countries.filter((c) => c.continent === id).length }))
    .filter((c) => c.count > 0);

  const card = (entry: MapEntry, size: "l" | "m" | "s") => (
    <li key={entry.id} data-testid="map-card" data-id={entry.id}>
      <button
        type="button"
        onClick={() => setOpen(entry)}
        className="group grid h-full w-full grid-cols-[minmax(0,1fr)] gap-1 rounded-xl bg-surface-1 p-1.5 text-left outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <Thumb thumb={thumbs?.[entry.id]} loading={!thumbs} className={size === "l" ? "aspect-[2/1]" : size === "m" ? "aspect-[4/3]" : "aspect-[5/4]"} />
        <span className="flex min-w-0 items-baseline justify-between gap-2 px-1.5 pt-0.5 pb-1">
          <span className={cn("min-w-0 flex-1 truncate font-medium", size === "s" ? "text-[13px]" : "text-sm")}>
            {entry.name}
            <span className="sr-only"> : ouvrir la carte</span>
          </span>
          <span className="shrink-0 font-mono text-[11px] text-[var(--faint)]">{kindLine(entry)}</span>
        </span>
      </button>
    </li>
  );

  return (
    <div ref={top} className="grid gap-14">
      <section id="monde" aria-labelledby="monde-title" className="scroll-mt-24">
        <SectionTitle id="monde-title" title="Monde" count={world.length} sub="Tous les pays, en Equal Earth par défaut ; Mercator et globe en un clic." />
        <ul className="grid gap-2.5">{world.map((m) => card(m, "l"))}</ul>
      </section>

      <section id="continents" aria-labelledby="continents-title" className="scroll-mt-24">
        <SectionTitle id="continents-title" title="Continents" count={continents.length} sub="Chaque continent centré sur lui-même, ses voisins en contexte." />
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))] gap-2.5">{continents.map((m) => card(m, "m"))}</ul>
      </section>

      <section id="afrique-de-l-ouest" aria-labelledby="ao-title" className="scroll-mt-24">
        <SectionTitle
          id="ao-title"
          title="Afrique de l'Ouest"
          count={region.length}
          sub="Les seize pays de l'Afrique de l'Ouest (ONU), dessinés à partir des subdivisions au 1:10 000 000 ; les douze membres de la CEDEAO sont marqués."
        />
        <ul className="grid gap-2.5 sm:grid-cols-2">{region.map((m) => card(m, "l"))}</ul>
      </section>

      <section id="pays" aria-labelledby="pays-title" className="scroll-mt-24">
        <SectionTitle id="pays-title" title="Pays" count={countries.length} sub="Chaque pays avec ses subdivisions de premier niveau (régions, États, provinces, départements) et ses principales villes." />
        <div className="mb-4 grid gap-2.5">
          <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[340px]">
            <span className="sr-only">Rechercher un pays</span>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : Bénin, Japon, bj…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
              data-testid="maps-search"
            />
          </label>
          <ul className="flex flex-wrap gap-1" aria-label="Continents">
            {[{ id: "all", count: countries.length }, ...continentCounts].map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-pressed={continent === c.id}
                  onClick={() => setContinent(c.id)}
                  data-testid={`maps-continent-${c.id}`}
                  className="flex h-8 items-center gap-1.5 rounded-md bg-surface-1 px-2.5 text-[13px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none"
                >
                  {c.id === "all" ? "Tous" : CONTINENT_LABELS[c.id]}
                  <span className="font-mono text-[11px] text-[var(--faint)]">{c.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <p className="sr-only" aria-live="polite">
          {shown.length} pays affichés
        </p>
        {shown.length === 0 ? (
          <p className="rounded-xl bg-surface-1 p-10 text-center text-muted-foreground">Aucun pays ne correspond à cette recherche.</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]" data-testid="maps-countries">
            {shown.map((m) => card(m, "s"))}
          </ul>
        )}
      </section>

      <MapPanel entry={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function SectionTitle({ id, title, count, sub }: { id: string; title: string; count: number; sub: string }) {
  return (
    <div className="mb-3">
      <h2 id={id} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
        {title}
        <span className="font-mono text-[12px] font-normal text-muted-foreground">{count}</span>
      </h2>
      <p className="max-w-[720px] text-[13px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function Thumb({ thumb, loading, className }: { thumb?: MapThumb; loading: boolean; className?: string }) {
  return (
    <span className={cn("grid place-items-center overflow-hidden rounded-lg bg-surface-2", className)} aria-hidden="true">
      {thumb ? (
        <svg viewBox={`0 0 ${thumb.w} ${thumb.h}`} className="h-[82%] w-[88%]">
          <path d={thumb.d} fill="color-mix(in oklab, var(--foreground) 22%, transparent)" className="transition-[fill] duration-200 group-hover:fill-[var(--primary)] motion-reduce:transition-none" />
        </svg>
      ) : loading ? (
        <span className="size-full animate-pulse bg-surface-3/40 motion-reduce:animate-none" />
      ) : null}
    </span>
  );
}
