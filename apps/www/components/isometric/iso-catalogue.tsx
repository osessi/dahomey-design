"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { isoHref } from "@/lib/item-pages/hrefs";
import { Segmented } from "@/components/home/segmented";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { FIGURES } from "@/lib/isometric/catalogue";
import { categoryCounts, filterFigures, type Access } from "@/lib/isometric/filter";
import { ISO_THEMES, isIsoTheme, themeOf, type IsoTheme } from "@/lib/isometric/themes";
import { cn } from "@/lib/utils";
import { Isometric } from "@/registry/dahomey/ui/isometric/isometric";
import { ISO_CATEGORY_LABELS, type IsoCategory } from "@/registry/dahomey/ui/isometric/types";
import { IsoDock, useIsoLook, type Look } from "./iso-dock";
import "./isometric.css";

const ACCESS_OPTIONS = [
  { value: "all", label: "Tout" },
  { value: "free", label: "Libres" },
  { value: "pro", label: "Pro" },
] as const;

const THEME_OPTIONS = [
  { value: "all", label: "Tous les thèmes" },
  ...(Object.keys(ISO_THEMES) as IsoTheme[]).map((t) => ({ value: t, label: ISO_THEMES[t].label })),
] as { value: IsoTheme | "all"; label: string }[];

const GRID: Record<Look["size"], string> = {
  s: "grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(168px,1fr))]",
  m: "grid-cols-[repeat(auto-fill,minmax(150px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(236px,1fr))]",
  l: "grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))]",
};

/** The isometric catalogue: categories, search, Free/Pro, a grid of live figures and the style dock. */
export function IsoCatalogue() {
  const [category, setCategory] = useState<IsoCategory | "all">("all");
  const [access, setAccess] = useState<Access>("all");
  const [query, setQuery] = useState("");
  const [look, setLook] = useIsoLook();
  const router = useRouter();
  const [theme, setTheme] = useState<IsoTheme | "all">("all");

  // `?theme=<id>` (the sidebar's rows) narrows the catalogue to one theme once the page is up.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("theme");
    if (isIsoTheme(wanted)) setTheme(wanted); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL after hydration
  }, []);

  const pickTheme = (next: IsoTheme | "all") => {
    setTheme(next);
    setCategory("all");
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("theme");
    else url.searchParams.set("theme", next);
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("dh:search"));
  };

  // `?figure=<slug>` (links shared before the figure pages) goes to that figure's page.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("figure");
    if (slug && FIGURES.some((f) => f.slug === slug)) router.replace(isoHref(slug));
  }, [router]);

  const pool = useMemo(() => (theme === "all" ? FIGURES : FIGURES.filter((f) => themeOf(f.category) === theme)), [theme]);
  const shown = useMemo(() => filterFigures(pool, { category, access, query }), [pool, category, access, query]);
  const counts = useMemo(() => categoryCounts(pool, access, query), [pool, access, query]);
  const total = counts.reduce((n, c) => n + c.count, 0);

  const categories = (
    <ul className="grid gap-px" aria-label="Catégories">
      {[{ category: "all" as const, count: total }, ...counts].map((c) => (
        <li key={c.category} className="shrink-0">
          <button
            type="button"
            aria-pressed={category === c.category}
            data-testid={`iso-cat-${c.category}`}
            onClick={() => setCategory(c.category)}
            className={cn(
              "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground",
            )}
          >
            <span className="min-w-0 flex-1 truncate">{c.category === "all" ? "Toutes" : ISO_CATEGORY_LABELS[c.category]}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <CatalogLayout
      className="iso-page"
      panel={
        <CollectionPanel title="Catégories" summary={category === "all" ? "Toutes" : ISO_CATEGORY_LABELS[category]}>
          {categories}
        </CollectionPanel>
      }
    >
      <header className="mb-6 grid gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Isométriques</h1>
          <p className="mt-1.5 max-w-[620px] text-muted-foreground">
            {FIGURES.length} dessins au trait en perspective isométrique, qui répondent au pointeur. Copie-les en SVG ou en React, ou
            installe-les avec la ligne de commande.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[320px]">
            <span className="sr-only">Rechercher un dessin</span>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : serveur, pirogue, colis…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
            />
          </label>
          <Segmented label="Accès" options={ACCESS_OPTIONS} value={access} onChange={setAccess} />
        </div>
        <div className="-mx-1 overflow-x-auto px-1">
          <Segmented label="Thème" options={THEME_OPTIONS} value={theme} onChange={pickTheme} className="w-max" />
        </div>
      </header>

      <p className="sr-only" aria-live="polite">
        {shown.length} dessins affichés
      </p>
      {shown.length === 0 ? (
        <p className="rounded-xl bg-surface-1 p-10 text-center text-muted-foreground">Aucun dessin ne correspond à cette recherche.</p>
      ) : (
        <ul className={cn("grid gap-2.5", GRID[look.size])} data-testid="iso-grid">
          {shown.map((figure) => (
            <li key={figure.slug} data-testid="iso-card" data-slug={figure.slug}>
              <Link
                href={isoHref(figure.slug)}
                className="group grid w-full grid-cols-[minmax(0,1fr)] rounded-xl bg-surface-1 p-1.5 text-left outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Isometric
                  figure={figure}
                  variant={look.variant}
                  strokeWidth={look.strokeWidth}
                  color={look.color ?? undefined}
                  mirror={look.mirror}
                  aria-hidden
                  className="aspect-[5/4] w-full"
                />
                <span className="flex min-w-0 items-center justify-between gap-2 px-2 pt-1 pb-1.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {figure.title}
                    <span className="sr-only"> : ouvrir</span>
                  </span>
                  {figure.pro ? (
                    <span className="rounded-[5px] bg-surface-3 px-1.5 text-[10px] font-semibold">Pro</span>
                  ) : (
                    <span aria-hidden className="max-w-[45%] truncate text-[11px] text-(--faint) max-sm:hidden">{ISO_CATEGORY_LABELS[figure.category]}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <IsoDock look={look} onChange={setLook} />
    </CatalogLayout>
  );
}
