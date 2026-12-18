"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { Announce } from "@/components/collections/panel-kit";
import { VirtualGrid } from "@/components/collections/virtual-grid";
import { loadLogoIndex } from "@/lib/logos/data";
import { createLogoSearch } from "@/lib/logos/search";
import { logoSvgPath, type LogoCategory, type LogoEntry, type LogoIndex, type LogoTheme } from "@/lib/logos/types";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { DEFAULT_VIEW, LOGO_BACKGROUNDS, LogoFilters, LogoToolbar, shownFile, type LogoView } from "./logo-filters";
import { LogoPanel } from "./logo-panel";
import { sharedItem } from "@/lib/collections/related";

const nf = new Intl.NumberFormat("fr-FR");

/** Tile sizes per card size: icon tiles are square, wordmark tiles wide. */
const TILE = { s: 104, m: 136, l: 184 } as const;

/** The logo collection: search, categories, display controls, a virtualised grid and the side panel. */
export function LogoCatalogue({ version, total, categories }: { version: string; total: number; categories: LogoCategory[] }) {
  const { mode } = useTheme();
  const [index, setIndex] = useState<LogoIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [view, setView] = useState<LogoView>(DEFAULT_VIEW);
  const [selected, setSelected] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  // State from the URL once mounted (the page is static).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the browser after hydration */
    setQuery(params.get("q") ?? "");
    setCategory(params.get("categorie"));
    setSelected(sharedItem(params, "logo"));
    if (params.get("variante") === "logotype") setView((v) => ({ ...v, kind: "wordmark" }));
    /* eslint-enable react-hooks/set-state-in-effect */
    loadLogoIndex(version).then(setIndex, () => setFailed(true));
  }, [version]);

  // Keep the URL shareable.
  useEffect(() => {
    if (!index) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("categorie", category);
    if (view.kind === "wordmark") params.set("variante", "logotype");
    if (selected) params.set("logo", selected);
    const search = params.toString();
    window.history.replaceState(window.history.state, "", search ? `?${search}` : window.location.pathname);
  }, [index, query, category, view.kind, selected]);

  const search = useMemo(() => (index ? createLogoSearch(index) : null), [index]);

  const { counts, visible, matching } = useMemo(() => {
    if (!index) return { counts: null, visible: [] as number[], matching: 0 };
    const found = search?.(deferredQuery) ?? index.logos.map((_, i) => i);
    const counts = new Map<number, number>();
    for (const i of found) for (const c of index.logos[i].cats) counts.set(c, (counts.get(c) ?? 0) + 1);
    const at = category ? index.categories.findIndex((c) => c.id === category) : -1;
    const visible = at >= 0 ? found.filter((i) => index.logos[i].cats.includes(at)) : found;
    return { counts, visible, matching: found.length };
  }, [index, search, deferredQuery, category]);

  const theme: LogoTheme = view.background === "theme" ? (mode === "dark" ? "dark" : "light") : view.background;
  const selectedLogo = index && selected ? (index.logos.find((l) => l.slug === selected) ?? null) : null;
  const onSelect = useCallback((slug: string) => setSelected((current) => (current === slug ? null : slug)), []);

  const width = view.kind === "wordmark" ? TILE[view.size] * 2 : TILE[view.size];
  const height = TILE[view.size];

  return (
    <div className={cn("mt-7 transition-[padding] duration-300 motion-reduce:transition-none", selectedLogo && "lg:pr-[372px]")}>
      <LogoToolbar query={query} onQuery={setQuery} total={total} view={view} onView={setView} />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <LogoFilters
          categories={index?.categories ?? categories}
          counts={counts}
          total={index ? matching : total}
          category={category}
          onCategory={setCategory}
        />

        <section aria-label="Logos" className="min-w-0">
          <Announce text={index ? `${nf.format(visible.length)} logos` : ""} />
          <p className="mb-3 text-[13px] text-muted-foreground" data-testid="logo-count">
            {index
              ? `${nf.format(visible.length)} logo${visible.length > 1 ? "s" : ""}${query.trim() ? ` pour « ${query.trim()} »` : ""}`
              : failed
                ? "Les logos n'ont pas pu être chargés."
                : "Chargement des logos…"}
          </p>
          {index ? (
            visible.length > 0 ? (
              <VirtualGrid
                count={visible.length}
                cellWidth={width}
                cellHeight={height}
                label={`${visible.length} logos`}
                testId="logo-grid"
                renderTile={(k) => {
                  const logo = index.logos[visible[k]];
                  return (
                    <LogoTile
                      logo={logo}
                      file={shownFile(logo, view.kind, theme)}
                      background={view.background === "theme" ? null : LOGO_BACKGROUNDS[theme]}
                      active={logo.slug === selected}
                      onSelect={onSelect}
                    />
                  );
                }}
              />
            ) : (
              <p className="rounded-xl bg-surface-1 px-4 py-12 text-center text-muted-foreground">
                Aucun logo pour « {query.trim()} ». Essaie le nom de la marque ou une catégorie.
              </p>
            )
          ) : (
            <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-2">
              {Array.from({ length: 24 }, (_, i) => (
                <div key={i} className="h-[136px] rounded-xl bg-surface-1" />
              ))}
            </div>
          )}
        </section>
      </div>

      {index && selectedLogo && (
        <LogoPanel index={index} logo={selectedLogo} kind={view.kind} theme={theme} onPick={setSelected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function LogoTile({
  logo,
  file,
  background,
  active,
  onSelect,
}: {
  logo: LogoEntry;
  file: string;
  background: string | null;
  active: boolean;
  onSelect: (slug: string) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={logo.subtitle ? `${logo.title} · ${logo.subtitle}` : logo.title}
      data-logo={logo.slug}
      onClick={() => onSelect(logo.slug)}
      style={background ? { background } : undefined}
      className={cn(
        "group relative flex size-full flex-col items-center rounded-xl p-3 transition-colors duration-150 motion-reduce:transition-none",
        "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary",
        active ? "dahomey-silver bg-surface-2" : "bg-surface-1 hover:bg-surface-2",
      )}
    >
      <span className="flex min-h-0 w-full flex-1 items-center justify-center px-2 pt-1">
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG files, thousands of them: no optimiser */}
        <img src={logoSvgPath(file)} alt="" loading="lazy" decoding="async" draggable={false} className="max-h-[58%] max-w-[72%] object-contain" />
      </span>
      <span
        className={cn(
          "w-full truncate pt-1 text-center text-[11px]",
          background ? (background === LOGO_BACKGROUNDS.dark ? "text-[#9da095]" : "text-[#5d5f57]") : "text-[var(--faint)]",
        )}
      >
        {logo.title}
        {logo.subtitle && <span> · {logo.subtitle}</span>}
      </span>
    </button>
  );
}
