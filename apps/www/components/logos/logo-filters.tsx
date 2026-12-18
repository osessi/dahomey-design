"use client";

import { Segmented } from "@/components/home/segmented";
import { FilterRow } from "@/components/collections/panel-kit";
import { Icon as SiteIcon } from "@/components/site/icons";
import { logoFile, type LogoCategory, type LogoEntry, type LogoKind, type LogoTheme } from "@/lib/logos/types";

export type LogoBackground = "theme" | "light" | "dark";
export type LogoSize = "s" | "m" | "l";

export type LogoView = { kind: LogoKind; background: LogoBackground; size: LogoSize };

export const DEFAULT_VIEW: LogoView = { kind: "icon", background: "theme", size: "m" };


/** Fixed tile backgrounds for the « Clair » and « Sombre » choices, the site's own surfaces. */
export const LOGO_BACKGROUNDS: Record<LogoTheme, string> = { light: "#f3f2ed", dark: "#151610" };

/** The file shown for a logo: the chosen kind (or its icon when it has no wordmark), for a theme. */
export function shownFile(logo: LogoEntry, kind: LogoView["kind"], theme: LogoTheme): string {
  return logoFile(logo, kind === "wordmark" && logo.wordmark ? "wordmark" : "icon", theme)!;
}

const nf = new Intl.NumberFormat("fr-FR");

/** Search and display controls of the logo page. */
export function LogoToolbar({
  query,
  onQuery,
  total,
  view,
  onView,
}: {
  query: string;
  onQuery: (query: string) => void;
  total: number;
  view: LogoView;
  onView: (view: LogoView) => void;
}) {
  const set = (patch: Partial<LogoView>) => onView({ ...view, ...patch });
  return (
    <div className="grid gap-3">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="logo-search" className="sr-only">
          Rechercher un logo
        </label>
        <SiteIcon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--faint)]" />
        <input
          id="logo-search"
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={`Rechercher parmi ${nf.format(total)} logos : marque, catégorie…`}
          autoComplete="off"
          spellCheck={false}
          className="h-12 w-full rounded-xl bg-surface-1 pr-4 pl-11 text-[15px] outline-none placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-ring"
        />
      </form>
      <div className="flex flex-wrap items-center gap-2" data-testid="logo-controls">
        <Segmented
          label="Variante"
          options={[
            { value: "icon", label: "Symbole" },
            { value: "wordmark", label: "Logotype" },
          ]}
          value={view.kind}
          onChange={(kind) => set({ kind })}
        />
        <Segmented
          label="Fond"
          options={[
            { value: "theme", label: "Thème", title: "Le fond du site, et la version du logo pour ce fond" },
            { value: "light", label: "Clair", title: "Fond clair" },
            { value: "dark", label: "Sombre", title: "Fond sombre" },
          ]}
          value={view.background}
          onChange={(background) => set({ background })}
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
          onChange={(size) => set({ size })}
        />
      </div>
    </div>
  );
}

/** The category column: every category with the number of logos the search leaves in it. */
export function LogoFilters({
  categories,
  counts,
  total,
  category,
  onCategory,
}: {
  categories: LogoCategory[];
  /** Per category index, logos matching the search. */
  counts: Map<number, number> | null;
  total: number;
  category: string | null;
  onCategory: (id: string | null) => void;
}) {
  return (
    <nav aria-label="Catégories de logos" className="lg:sticky lg:top-[72px] lg:max-h-[calc(100vh-90px)] lg:self-start lg:overflow-y-auto lg:[scrollbar-width:none]">
      <ul className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] lg:grid lg:grid-cols-[minmax(0,1fr)] lg:gap-px lg:overflow-visible">
        <FilterRow active={!category} onClick={() => onCategory(null)} label="Toutes" count={total} testId="logo-category-all" />
        {categories.map((c, i) => {
          const count = counts ? (counts.get(i) ?? 0) : c.count;
          return (
            <FilterRow
              key={c.id}
              active={category === c.id}
              onClick={() => onCategory(category === c.id ? null : c.id)}
              label={c.fr}
              count={count}
              disabled={count === 0 && category !== c.id}
              testId={`logo-category-${c.id}`}
            />
          );
        })}
      </ul>
    </nav>
  );
}
