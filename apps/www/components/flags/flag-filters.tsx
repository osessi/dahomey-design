"use client";

import { Segmented } from "@/components/home/segmented";
import { FilterRow } from "@/components/collections/panel-kit";
import { Icon as SiteIcon } from "@/components/site/icons";
import type { FlagGroup, FlagRegion } from "@/lib/flags/types";
import type { FlagShape } from "@/registry/dahomey/ui/flag";

export type FlagSize = "s" | "m" | "l";
export type FlagView = { shape: FlagShape; size: FlagSize };
export const DEFAULT_FLAG_VIEW: FlagView = { shape: "rect", size: "m" };

export const SHAPE_LABELS: Record<FlagShape, string> = {
  rect: "4:3",
  square: "1:1",
  circle: "Cercle",
  rounded: "Arrondi",
  wave: "Ondulé",
};

const nf = new Intl.NumberFormat("fr-FR");

export type FlagFilter = { kind: string | null; continent: string | null; region: string | null };

/** Search, shape and size of the flag page. */
export function FlagToolbar({
  query,
  onQuery,
  total,
  view,
  onView,
}: {
  query: string;
  onQuery: (query: string) => void;
  total: number;
  view: FlagView;
  onView: (view: FlagView) => void;
}) {
  return (
    <div className="grid gap-3">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="flag-search" className="sr-only">
          Rechercher un drapeau
        </label>
        <SiteIcon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--faint)]" />
        <input
          id="flag-search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={`Rechercher parmi ${nf.format(total)} drapeaux : nom, code ISO (BJ, BEN, 204)…`}
          autoComplete="off"
          spellCheck={false}
          className="h-12 w-full rounded-xl bg-surface-1 pr-4 pl-11 text-[15px] outline-none placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-ring"
        />
      </form>
      <div className="flex flex-wrap items-center gap-2" data-testid="flag-controls">
        <Segmented
          label="Forme"
          options={(Object.keys(SHAPE_LABELS) as FlagShape[]).map((value) => ({ value, label: SHAPE_LABELS[value] }))}
          value={view.shape}
          onChange={(shape) => onView({ ...view, shape })}
        />
        <Segmented
          label="Taille"
          mono
          options={[
            { value: "s", label: "S", title: "Petites cartes" },
            { value: "m", label: "M", title: "Cartes moyennes" },
            { value: "l", label: "L", title: "Grandes cartes" },
          ]}
          value={view.size}
          onChange={(size) => onView({ ...view, size })}
        />
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-1 lg:gap-px">
      <h2 className="hidden px-2.5 pt-3 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase first:pt-0 lg:block">{title}</h2>
      <ul aria-label={title} className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:grid lg:grid-cols-[minmax(0,1fr)] lg:gap-px lg:overflow-visible lg:pb-0">
        {children}
      </ul>
    </section>
  );
}

/** The filter column: kind, continent and region, each with what the search leaves in it. */
export function FlagFilters({
  kinds,
  continents,
  regions,
  counts,
  total,
  filter,
  onFilter,
}: {
  kinds: FlagGroup[];
  continents: FlagGroup[];
  regions: FlagRegion[];
  counts: { kind: Map<string, number>; continent: Map<string, number>; region: Map<string, number> } | null;
  total: number;
  filter: FlagFilter;
  onFilter: (filter: FlagFilter) => void;
}) {
  const n = (key: "kind" | "continent" | "region", group: FlagGroup) => (counts ? (counts[key].get(group.id) ?? 0) : group.count);
  const shownRegions = regions.filter((r) => !filter.continent || r.continent === filter.continent);
  return (
    <nav aria-label="Filtres des drapeaux" className="grid gap-3 lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-90px)] lg:self-start lg:overflow-y-auto lg:[scrollbar-width:none]">
      <Section title="Type">
        <FilterRow active={!filter.kind} onClick={() => onFilter({ ...filter, kind: null })} label="Tous" count={total} testId="flag-kind-all" />
        {kinds.map((k) => (
          <FilterRow
            key={k.id}
            active={filter.kind === k.id}
            onClick={() => onFilter({ ...filter, kind: filter.kind === k.id ? null : k.id })}
            label={k.fr}
            count={n("kind", k)}
            disabled={n("kind", k) === 0 && filter.kind !== k.id}
            testId={`flag-kind-${k.id}`}
          />
        ))}
      </Section>
      <Section title="Continent">
        {continents.map((c) => (
          <FilterRow
            key={c.id}
            active={filter.continent === c.id}
            onClick={() => onFilter({ ...filter, continent: filter.continent === c.id ? null : c.id, region: null })}
            label={c.fr}
            count={n("continent", c)}
            disabled={n("continent", c) === 0 && filter.continent !== c.id}
            testId={`flag-continent-${c.id}`}
          />
        ))}
      </Section>
      {shownRegions.length > 0 && (
        <Section title="Région">
          {shownRegions.map((r) => (
            <FilterRow
              key={r.id}
              active={filter.region === r.id}
              onClick={() => onFilter({ ...filter, region: filter.region === r.id ? null : r.id })}
              label={r.fr}
              count={n("region", r)}
              disabled={n("region", r) === 0 && filter.region !== r.id}
              testId={`flag-region-${r.id}`}
            />
          ))}
        </Section>
      )}
    </nav>
  );
}
