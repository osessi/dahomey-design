"use client";

import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { Link } from "@/i18n/navigation";
import { useEffect, useMemo, useState } from "react";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { CopyButton } from "@/components/site/copy-button";
import { importedHref } from "@/lib/imported/href";
import type { ImportedItem, ImportedMeta } from "@/lib/imported/types";
import type { FirstPartyEntry } from "@/lib/usage/first-party";
import { installCommand } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { CopyCode } from "./copy-code";
import { LivePreview } from "./live-preview";
import { Credit, Notice } from "./credit";

export const ROW =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-start whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

const PAGE = 60;

const GRID = {
  sm: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5",
  md: "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3",
  lg: "grid-cols-1",
} as const;
/** Items per category in the overview: one or two rows. */
const OVERVIEW = { sm: 10, md: 6, lg: 2 } as const;
const STAGE = { sm: "aspect-[4/3]", md: "h-60", lg: "h-[440px]" } as const;

/** The generic catalogue of an imported source: categories in the panel, then every item live, with install, code and its page. */
export function ImportedCatalogue({ meta, house = [] }: { meta: ImportedMeta; /** On a usage page: the Dahomey items of the sub-section, each linking to its own page. */ house?: FirstPartyEntry[] }) {
  const t = useTranslations("collection");
  const tr = useLabel();
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  // `?planche`: the contact sheet the import review is made from, every item live at once.
  const [sheet, setSheet] = useState(false);
  const size = meta.preview.size ?? "md";

  // `?categorie=<id>` (the links of an item's page) opens on that category.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get("categorie");
    if (wanted && (meta.categories.some((c) => c.id === wanted) || (wanted === HOUSE && house.length))) setCategory(wanted); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL after hydration
    if (params.has("planche")) {
      setSheet(true);
      setShown(Infinity);
    }
  }, [meta.categories, house.length]);

  const pick = (next: string) => {
    setCategory(next);
    if (!sheet) setShown(PAGE);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("categorie");
    else url.searchParams.set("categorie", next);
    window.history.replaceState(null, "", url);
  };

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return meta.items.filter((i) => (category === "all" || i.category === category) && (!q || i.title.toLowerCase().includes(q) || i.slug.includes(q)));
  }, [meta.items, category, query]);
  const houseShown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return category === "all" || category === HOUSE ? house.filter((h) => !q || h.title.toLowerCase().includes(q) || h.slug.includes(q)) : [];
  }, [house, category, query]);
  const categories = house.length ? [{ id: HOUSE, label: "Dahomey", count: house.length }, ...meta.categories] : meta.categories;

  // Sizes can differ by category (blocks are wide): a mixed list uses the default size.
  const sizeOf = (c: string) => meta.preview.categorySize?.[c] ?? size;
  const gridSize = category === "all" ? size : sizeOf(category);
  const overview = category === "all" && !query.trim() && !sheet && categories.length > 1;
  const found = items.length + houseShown.length;

  const label = category === "all" ? "Toutes" : (categories.find((c) => c.id === category)?.label ?? "Toutes");
  // A usage page (route « section/sub ») is named by its taxonomy id; its lead is built here, in the reader's language.
  const usage = meta.page.route.includes("/");
  const title = tr(meta.page.title, meta.id);
  const lead = usage ? t("usageLead", { collections: (meta.credits?.length ?? 0) + (house.length ? 1 : 0) }) : tr(meta.page.lead);

  return (
    <CatalogLayout
      className="dh-item"
      panel={
        <CollectionPanel title={meta.credits && meta.items.some((i) => i.source) ? "Sources" : "Catégories"} summary={label} footer={<Credit meta={meta} compact />}>
          <ul className="grid gap-px" aria-label={tr("Catégories")}>
            {[{ id: "all", label: "Toutes", count: meta.items.length + house.length }, ...categories].map((c) => (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={category === c.id}
                  data-testid={`imported-category-${c.id}`}
                  onClick={() => pick(c.id)}
                  className={cn(ROW, "aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground")}
                >
                  <span className="min-w-0 flex-1 truncate">{tr(c.label)}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <header className="mb-6">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">{title}</h1>
        <p className="mt-1.5 max-w-[680px] text-muted-foreground">
          <span className="font-medium text-foreground">{meta.count}</span> {lead}
        </p>
        {meta.page.notice && <Notice notice={meta.page.notice} className="mt-4" />}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="relative flex h-9 w-full max-w-[320px] items-center rounded-lg bg-surface-1 px-3">
            <span className="sr-only">{t("searchIn", { title })}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShown(PAGE);
              }}
              placeholder={t("search")}
              data-testid="imported-search"
              className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
          <p className="font-mono text-xs text-muted-foreground" role="status" data-testid="imported-count">
            {t("results", { count: found })}
          </p>
        </div>
      </header>

      {overview ? (
        // Every category, a first row of each: the panel or « Tout voir » opens the rest.
        <div className="grid gap-10">
          {house.length > 0 && <HouseSection entries={house} onAll={() => pick(HOUSE)} />}
          {meta.categories.map((c) => {
            const inCategory = meta.items.filter((i) => i.category === c.id);
            const take = OVERVIEW[sizeOf(c.id)];
            return (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} data-testid={`imported-section-${c.id}`}>
                <div className="mb-3 flex items-baseline gap-2">
                  <h2 id={`cat-${c.id}`} className="text-[15px] font-semibold tracking-[-0.01em]">
                    {tr(c.label)}
                  </h2>
                  <span className="font-mono text-[11px] text-muted-foreground">{c.count}</span>
                  {c.count > take && (
                    <button type="button" onClick={() => pick(c.id)} className="ms-auto text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                      {t("seeAll")}
                    </button>
                  )}
                </div>
                <ul className={cn("grid gap-2.5", GRID[sizeOf(c.id)])}>
                  {inCategory.slice(0, take).map((item) => (
                    <Card key={`${item.source ?? meta.id}/${item.slug}`} meta={meta} item={item} size={sizeOf(c.id)} eager={false} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : category === HOUSE ? (
        <HouseGrid entries={houseShown} />
      ) : (
        <>
        {houseShown.length > 0 && <HouseGrid entries={houseShown} className="mb-2.5" />}
        <ul className={cn("grid gap-2.5", GRID[gridSize])} data-testid="imported-grid">
          {items.slice(0, shown).map((item) => (
            <Card key={`${item.source ?? meta.id}/${item.slug}`} meta={meta} item={item} size={sizeOf(item.category)} eager={sheet} />
          ))}
        </ul>
        </>
      )}
      {found === 0 && <p className="mt-10 text-center text-sm text-muted-foreground">{t("noMatch")}</p>}
      {!overview && items.length > shown && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            data-testid="imported-more"
            className="h-9 rounded-lg bg-surface-1 px-4 text-sm text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {t("more", { count: Math.min(PAGE, items.length - shown), left: items.length - shown })}
          </button>
        </div>
      )}
    </CatalogLayout>
  );
}

function Card({ meta, item, size, eager }: { meta: ImportedMeta; item: ImportedItem; size: "sm" | "md" | "lg"; eager: boolean }) {
  const t = useTranslations("collection");
  const command = installCommand("pnpm", item.name);
  const href = importedHref(item.route ?? meta.page.route, item.slug);
  // On a usage page, each item brings its own source's preview layout.
  const stage = item.stage;
  return (
    <li data-testid="imported-card" data-slug={item.slug} className="flex min-w-0 flex-col rounded-xl bg-surface-1 p-1.5">
      <LivePreview
        source={item.source ?? meta.id}
        slug={item.slug}
        title={item.title}
        props={stage ? stage.props : { ...meta.preview.props, ...meta.preview.perItem?.[item.slug] }}
        interactive={stage ? stage.interactive : meta.preview.interactive}
        width={stage ? stage.width : (meta.preview.categoryWidth?.[item.category] ?? meta.preview.width)}
        frame={stage ? stage.frame : (meta.preview.categoryFrame?.[item.category] ?? meta.preview.frame)}
        missingLabel={item.preview === false ? t("noPreview") : undefined}
        eager={eager}
        className={cn(STAGE[size], stage ? stage.className : meta.preview.className)}
      />
      <div className="flex flex-1 flex-col gap-2.5 px-1.5 pt-2.5 pb-1">
        <h2 className="min-w-0 truncate text-[13px] font-medium">
          <Link href={href} className="outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring">
            {item.title}
          </Link>
        </h2>
        <div className={cn("mt-auto flex gap-1", size === "sm" && "[&_button]:px-2")}>
          <CopyButton text={command} label={t("installLabel", { title: item.title })} caption={t("install")} />
          <CopyCode name={item.name} title={item.title} />
        </div>
      </div>
    </li>
  );
}

const HOUSE = "dahomey";

/** The Dahomey items of a usage page, in the overview: a first row, « Tout voir » opens them all. */
function HouseSection({ entries, onAll }: { entries: FirstPartyEntry[]; onAll: () => void }) {
  const t = useTranslations("collection");
  return (
    <section aria-labelledby="cat-dahomey" data-testid="imported-section-dahomey">
      <div className="mb-3 flex items-baseline gap-2">
        <h2 id="cat-dahomey" className="text-[15px] font-semibold tracking-[-0.01em]">
          Dahomey
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">{entries.length}</span>
        {entries.length > 6 && (
          <button type="button" onClick={onAll} className="ms-auto text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            {t("seeAll")}
          </button>
        )}
      </div>
      <HouseGrid entries={entries.slice(0, 6)} />
    </section>
  );
}

/** Dahomey items keep their own page (live demo, API, install): the card links to it. */
function HouseGrid({ entries, className }: { entries: FirstPartyEntry[]; className?: string }) {
  const t = useTranslations("collection");
  const tr = useLabel();
  return (
    <ul className={cn("grid grid-cols-1 gap-2.5 md:grid-cols-2 2xl:grid-cols-3", className)} data-testid="usage-house-grid">
      {entries.map((e) => (
        <li key={e.href} data-testid="usage-house-card" className="flex min-w-0 flex-col rounded-xl bg-surface-1 p-1.5">
          <Link
            href={e.href}
            className="group flex flex-1 flex-col gap-1.5 rounded-lg bg-surface-2 p-4 outline-none transition-colors duration-200 hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <span className="font-mono text-[11px] text-muted-foreground">{tr(e.collection)}</span>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">{e.title}</span>
            <span className="line-clamp-3 text-[13px] text-muted-foreground">{e.lead}</span>
            <span className="mt-auto pt-2 text-xs text-muted-foreground group-hover:text-foreground">{t("seePage")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
