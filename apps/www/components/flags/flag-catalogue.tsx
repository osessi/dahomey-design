"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Announce } from "@/components/collections/panel-kit";
import { VirtualGrid } from "@/components/collections/virtual-grid";
import { loadFlagIndex } from "@/lib/flags/data";
import { createFlagSearch } from "@/lib/flags/search";
import type { FlagEntry, FlagGroup, FlagIndex, FlagRegion } from "@/lib/flags/types";
import { cn } from "@/lib/utils";
import { FLAG_SHAPES, type FlagShape } from "@/registry/dahomey/ui/flag";
import { DEFAULT_FLAG_VIEW, FlagFilters, FlagToolbar, type FlagFilter, type FlagView } from "./flag-filters";
import { FlagPanel } from "./flag-panel";
import { FlagPicture } from "./flag-picture";
import { sharedItem } from "@/lib/collections/related";

const nf = new Intl.NumberFormat("fr-FR");

/** Picture height per card size. */
const PICTURE = { s: 36, m: 54, l: 84 } as const;

/** The flag collection: search by name or code, kind, continent and region, five shapes, side panel. */
export function FlagCatalogue({
  version,
  total,
  kinds,
  continents,
  regions,
}: {
  version: string;
  total: number;
  kinds: FlagGroup[];
  continents: FlagGroup[];
  regions: FlagRegion[];
}) {
  const [index, setIndex] = useState<FlagIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FlagFilter>({ kind: null, continent: null, region: null });
  const [view, setView] = useState<FlagView>(DEFAULT_FLAG_VIEW);
  const [selected, setSelected] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shape = params.get("forme");
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the browser after hydration */
    setQuery(params.get("q") ?? "");
    setFilter({ kind: params.get("type"), continent: params.get("continent"), region: params.get("region") });
    setSelected(sharedItem(params, "drapeau"));
    if (shape && (FLAG_SHAPES as readonly string[]).includes(shape)) setView((v) => ({ ...v, shape: shape as FlagShape }));
    /* eslint-enable react-hooks/set-state-in-effect */
    loadFlagIndex(version).then(setIndex, () => setFailed(true));
  }, [version]);

  useEffect(() => {
    if (!index) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (filter.kind) params.set("type", filter.kind);
    if (filter.continent) params.set("continent", filter.continent);
    if (filter.region) params.set("region", filter.region);
    if (view.shape !== "rect") params.set("forme", view.shape);
    if (selected) params.set("drapeau", selected);
    const search = params.toString();
    window.history.replaceState(window.history.state, "", search ? `?${search}` : window.location.pathname);
  }, [index, query, filter, view.shape, selected]);

  const search = useMemo(() => (index ? createFlagSearch(index) : null), [index]);

  // Each filter's counts follow the search and the other filters, never itself.
  const { visible, counts, matching } = useMemo(() => {
    if (!index) return { visible: [] as number[], counts: null, matching: 0 };
    const found = search?.(deferredQuery) ?? index.flags.map((_, i) => i);
    const pass = (f: FlagEntry, skip: keyof FlagFilter | null) =>
      (skip === "kind" || !filter.kind || f.kind === filter.kind) &&
      (skip === "continent" || !filter.continent || f.continent === filter.continent) &&
      (skip === "region" || !filter.region || f.region === filter.region);
    const tally = (key: keyof FlagFilter) => {
      const map = new Map<string, number>();
      for (const i of found) {
        const f = index.flags[i];
        const value = f[key];
        if (value && pass(f, key)) map.set(value, (map.get(value) ?? 0) + 1);
      }
      return map;
    };
    return {
      visible: found.filter((i) => pass(index.flags[i], null)),
      counts: { kind: tally("kind"), continent: tally("continent"), region: tally("region") },
      matching: found.filter((i) => pass(index.flags[i], "kind")).length,
    };
  }, [index, search, deferredQuery, filter]);

  const selectedFlag = index && selected ? (index.flags.find((f) => f.id === selected) ?? null) : null;
  const onSelect = useCallback((id: string) => setSelected((current) => (current === id ? null : id)), []);

  const picture = PICTURE[view.size];
  const wide = view.shape === "rect" || view.shape === "wave";
  const cellWidth = Math.max(wide ? Math.round(picture * 1.33) + 40 : picture + 48, 104);
  const cellHeight = picture + (view.shape === "wave" ? 24 : 12) + 40;

  return (
    <div className={cn("mt-7 transition-[padding] duration-300 motion-reduce:transition-none", selectedFlag && "lg:pr-[372px]")}>
      <FlagToolbar query={query} onQuery={setQuery} total={total} view={view} onView={setView} />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <FlagFilters
          kinds={index?.kinds ?? kinds}
          continents={index?.continents ?? continents}
          regions={index?.regions ?? regions}
          counts={counts}
          total={index ? matching : total}
          filter={filter}
          onFilter={setFilter}
        />

        <section aria-label="Drapeaux" className="min-w-0">
          <Announce text={index ? `${nf.format(visible.length)} drapeaux` : ""} />
          <p className="mb-3 text-[13px] text-muted-foreground" data-testid="flag-count">
            {index
              ? `${nf.format(visible.length)} drapeau${visible.length > 1 ? "x" : ""}${query.trim() ? ` pour « ${query.trim()} »` : ""}`
              : failed
                ? "Les drapeaux n'ont pas pu être chargés."
                : "Chargement des drapeaux…"}
          </p>
          {index ? (
            visible.length > 0 ? (
              <VirtualGrid
                count={visible.length}
                cellWidth={cellWidth}
                cellHeight={cellHeight}
                label={`${visible.length} drapeaux`}
                testId="flag-grid"
                renderTile={(k) => {
                  const entry = index.flags[visible[k]];
                  return <FlagTile entry={entry} shape={view.shape} height={picture} active={entry.id === selected} onSelect={onSelect} />;
                }}
              />
            ) : (
              <p className="rounded-xl bg-surface-1 px-4 py-12 text-center text-muted-foreground">
                Aucun drapeau pour « {query.trim()} ». Essaie un nom, en français ou en anglais, ou un code ISO.
              </p>
            )
          ) : (
            <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
              {Array.from({ length: 30 }, (_, i) => (
                <div key={i} className="h-[106px] rounded-xl bg-surface-1" />
              ))}
            </div>
          )}
        </section>
      </div>

      {index && selectedFlag && <FlagPanel index={index} entry={selectedFlag} shape={view.shape} onPick={setSelected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function FlagTile({
  entry,
  shape,
  height,
  active,
  onSelect,
}: {
  entry: FlagEntry;
  shape: FlagShape;
  height: number;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={`${entry.fr} · ${entry.en}`}
      data-flag-id={entry.id}
      onClick={() => onSelect(entry.id)}
      className={cn(
        "group flex size-full flex-col items-center justify-between rounded-xl px-2 pt-3 pb-2 transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary",
        active ? "dahomey-silver bg-surface-2" : "bg-surface-1 hover:bg-surface-2",
      )}
    >
      <span className="flex flex-1 items-center justify-center">
        <FlagPicture entry={entry} shape={shape} height={height} />
      </span>
      <span className="flex w-full min-w-0 items-baseline justify-center gap-1.5 pt-1.5 text-[11px]">
        <span className="truncate text-muted-foreground">{entry.fr}</span>
        {entry.alpha2 && <span className="shrink-0 font-mono text-[10px] text-[var(--faint)]">{entry.alpha2}</span>}
      </span>
    </button>
  );
}
