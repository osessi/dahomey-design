"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from "react";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { Icon as SiteIcon } from "@/components/site/icons";
import { DEFAULT_ICON_STYLE, resolveIconStyle, type IconData, type IconStyle } from "@/lib/icon-engine";
import { nearest, sharedItem } from "@/lib/collections/related";
import { fetchIconData, iconData, loadIndex, loadSearch } from "@/lib/icons/data";
import { createIconSearch } from "@/lib/icons/search";
import { FLAG_FILLED_SET, type IconCategory, type IconIndex, type IconSearchFile, type IconSetInfo } from "@/lib/icons/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/registry/dahomey/ui/icon";
import { IconGrid } from "./icon-grid";
import { IconPanel } from "./icon-panel";
import { StyleDock, type DockLimits } from "./style-dock";

const STYLE_KEY = "dahomey-icon-style";
const nf = new Intl.NumberFormat("fr-FR");

function readStoredStyle(): IconStyle {
  try {
    const raw = localStorage.getItem(STYLE_KEY);
    return raw ? resolveIconStyle(JSON.parse(raw) as Partial<IconStyle>) : DEFAULT_ICON_STYLE;
  } catch {
    return DEFAULT_ICON_STYLE;
  }
}

/** Browser of the icon library: search, categories, sets, style dock, side panel. */
export function IconBrowser({
  version,
  total,
  sets,
  categories,
  children,
}: {
  /** Version of the generated data, so the index is never an older one than the chunks. */
  version: string;
  total: number;
  sets: IconSetInfo[];
  categories: IconCategory[];
  /** The page's title and introduction, above the search. */
  children?: ReactNode;
}) {
  const [index, setIndex] = useState<IconIndex | null>(null);
  const [keywords, setKeywords] = useState<IconSearchFile | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [setFilter, setSetFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedData, setSelectedData] = useState<IconData | undefined>(undefined);
  const [style, setStyle] = useState<IconStyle>(DEFAULT_ICON_STYLE);
  const deferredQuery = useDeferredValue(query);

  // State from the URL and the stored style, once mounted (the page is static).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the browser after hydration */
    setQuery(params.get("q") ?? "");
    setCategory(params.get("categorie"));
    setSetFilter(params.get("jeu"));
    setSelectedId(sharedItem(params, "icone"));
    setStyle(readStoredStyle());
    /* eslint-enable react-hooks/set-state-in-effect */
    loadIndex(version).then(setIndex, () => setFailed(true));
  }, [version]);

  // Keywords: when a search starts (focus on the field, or a query in the URL).
  const [wantKeywords, setWantKeywords] = useState(false);
  useEffect(() => {
    if (!index || keywords || !(wantKeywords || query)) return;
    loadSearch(index.v).then(setKeywords, () => undefined);
  }, [index, keywords, query, wantKeywords]);

  const updateStyle = useCallback((next: IconStyle) => {
    setStyle(next);
    try {
      localStorage.setItem(STYLE_KEY, JSON.stringify(next));
    } catch {
      // Private mode: the style lasts for the visit.
    }
  }, []);

  // Keep the URL shareable.
  useEffect(() => {
    if (!index) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("categorie", category);
    if (setFilter) params.set("jeu", setFilter);
    if (selectedId) params.set("icone", selectedId);
    const search = params.toString();
    window.history.replaceState(window.history.state, "", search ? `?${search}` : window.location.pathname);
  }, [index, query, category, setFilter, selectedId]);

  // The search engine is built on the first query: browsing never pays for it.
  const searching = deferredQuery.trim() !== "";
  const engine = useMemo(
    () => (index && searching ? createIconSearch(index, keywords ?? undefined) : null),
    [index, keywords, searching],
  );

  // Search and set filter first (the category counts follow them), then the category.
  const { matching, counts, visible } = useMemo(() => {
    if (!index) return { matching: [] as number[], counts: new Map<number, number>(), visible: [] as number[] };
    const found = engine?.search(deferredQuery) ?? index.list.map((_, i) => i);
    const setAt = setFilter ? index.sets.findIndex((s) => s.id === setFilter) : -1;
    const matching = setAt >= 0 ? found.filter((i) => index.set[i] === setAt) : found;
    const counts = new Map<number, number>();
    for (const i of matching) counts.set(index.cat[i], (counts.get(index.cat[i]) ?? 0) + 1);
    const catAt = category ? index.categories.findIndex((c) => c.id === category) : -1;
    const visible = catAt >= 0 ? matching.filter((i) => index.cat[i] === catAt) : matching;
    return { matching, counts, visible };
  }, [index, engine, deferredQuery, setFilter, category]);

  const selected = index && selectedId ? index.ids.indexOf(selectedId) : -1;

  // Neighbours of the open icon: same category and same set, around it in the catalogue's order.
  const related = useMemo(() => {
    if (!index || selected < 0) return [];
    const pool: number[] = [];
    for (let i = 0; i < index.ids.length; i++) if (index.cat[i] === index.cat[selected] && index.set[i] === index.set[selected]) pool.push(i);
    return nearest(pool, selected, 8);
  }, [index, selected]);

  // A set drawn with filled shapes (Phosphor) has no stroke: corners and line do
  // not apply to it, and its weight steps through its own three weights.
  const limits = useMemo<DockLimits>(() => {
    if (!index || !setFilter) return {};
    const at = index.sets.findIndex((s) => s.id === setFilter);
    if (at < 0) return {};
    let filled = true;
    for (let i = 0; i < index.set.length && filled; i++) if (index.set[i] === at && !(index.flags[i] & FLAG_FILLED_SET)) filled = false;
    if (!filled) return {};
    const name = index.sets[at].name.replace(/ Icons$/, "");
    const reason = `${name} est dessiné en formes pleines, sans trait.`;
    return { corners: reason, line: reason, weightHint: "Trois graisses du jeu : fine, normale, grasse." };
  }, [index, setFilter]);

  // The selected icon's drawing, even when its chunk is not in view.
  useEffect(() => {
    if (!index || selected < 0) return;
    const ready = iconData(index, selected);
    if (ready) {
      setSelectedData(ready); // eslint-disable-line react-hooks/set-state-in-effect -- data already in memory
      return;
    }
    let live = true;
    fetchIconData(index, selected).then((d) => live && setSelectedData(d), () => undefined);
    return () => {
      live = false;
    };
  }, [index, selected]);

  const onSelect = useCallback((i: number) => {
    setSelectedData(undefined);
    setSelectedId((current) => (index && index.ids[i] === current ? null : (index?.ids[i] ?? null)));
  }, [index]);

  const shownCategories = index?.categories ?? categories;
  const shownTotal = index ? matching.length : total;

  const categoryLabel = category ? shownCategories.find((c) => c.id === category)?.fr : undefined;

  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Catégories" summary={categoryLabel ?? "Toutes"}>
          <ul aria-label="Catégories d'icônes" className="grid gap-px">
            <CategoryRow active={!category} onClick={() => setCategory(null)} label="Toutes" count={shownTotal} />
            {shownCategories.map((c, i) => (
              <CategoryRow
                key={c.id}
                id={c.id}
                active={category === c.id}
                onClick={() => setCategory(category === c.id ? null : c.id)}
                label={c.fr}
                count={index ? (counts.get(i) ?? 0) : c.count}
              />
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <div className={cn("transition-[padding] duration-300", selected >= 0 && "lg:pr-[372px]")}>
        {children}
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mt-7">
          <label htmlFor="icon-search" className="sr-only">
            Rechercher une icône
          </label>
          <SiteIcon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--faint)]" />
          <input
            id="icon-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setWantKeywords(true)}
            placeholder={`Rechercher parmi ${nf.format(total)} icônes…`}
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full rounded-xl bg-surface-1 pr-4 pl-11 text-[15px] outline-none placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Jeux d'icônes">
          <Chip active={!setFilter} onClick={() => setSetFilter(null)} label="Tous les jeux" />
          {sets.map((s) => (
            <Chip key={s.id} active={setFilter === s.id} onClick={() => setSetFilter(setFilter === s.id ? null : s.id)} label={s.name} count={s.count} />
          ))}
        </div>

        <section aria-label="Résultats" className="mt-5 min-w-0">
          <Announce text={index ? `${nf.format(visible.length)} icônes` : ""} />
          <p className="mb-3 text-[13px] text-muted-foreground" data-testid="icon-count">
            {index
              ? `${nf.format(visible.length)} icône${visible.length > 1 ? "s" : ""}${query ? ` pour « ${query.trim()} »` : ""}`
              : failed
                ? "Les icônes n'ont pas pu être chargées."
                : "Chargement des icônes…"}
          </p>
          {index ? (
            visible.length > 0 ? (
              <IconGrid index={index} items={visible} style={style} selected={selected >= 0 ? selected : null} onSelect={onSelect} />
            ) : (
              <p className="rounded-xl bg-surface-1 px-4 py-12 text-center text-muted-foreground">
                Aucune icône pour « {query.trim()} ». Essaie un autre mot, en français ou en anglais.
              </p>
            )
          ) : (
            <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-1.5">
              {Array.from({ length: 48 }, (_, i) => (
                <div key={i} className="h-[72px] rounded-lg bg-surface-1" />
              ))}
            </div>
          )}
        </section>
        <StyleDock style={style} onChange={updateStyle} limits={limits} />

        {index && selected >= 0 && (
          <IconPanel
            icon={{ id: index.ids[selected], name: index.list[selected], set: index.sets[index.set[selected]] }}
            data={selectedData ?? iconData(index, selected)}
            category={index.categories[index.cat[selected]]}
            style={style}
            related={related.map((i) => ({ key: index.ids[i], label: index.list[i], picture: <RelatedIcon index={index} i={i} style={style} /> }))}
            onPick={setSelectedId}
            onClose={() => setSelectedId(null)}
          />
        )}
      </div>
    </CatalogLayout>
  );
}

/** A neighbour's drawing in the open panel, fetched with its chunk when it is not in view. */
function RelatedIcon({ index, i, style }: { index: IconIndex; i: number; style: IconStyle }) {
  const [fetched, setFetched] = useState<{ i: number; data: IconData } | null>(null);
  const ready = iconData(index, i);
  useEffect(() => {
    if (ready) return;
    let live = true;
    fetchIconData(index, i).then((data) => live && setFetched({ i, data }), () => undefined);
    return () => {
      live = false;
    };
  }, [index, i, ready]);
  const data = ready ?? (fetched?.i === i ? fetched.data : undefined);
  return data ? <Icon icon={data} {...style} size={24} /> : <span className="size-6" />;
}

/** Reads the result count once typing pauses, not at every key. */
function Announce({ text }: { text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setSaid(text), 600);
    return () => window.clearTimeout(timer);
  }, [text]);
  return (
    <p className="sr-only" aria-live="polite">
      {said}
    </p>
  );
}

function Chip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-surface-1 px-3 text-[13px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-surface-3 aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      {label}
      {count !== undefined && <span className="font-mono text-[11px] text-[var(--faint)]">{nf.format(count)}</span>}
    </button>
  );
}

function CategoryRow({
  id,
  active,
  onClick,
  label,
  count,
}: {
  id?: string;
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <li className="shrink-0">
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        data-testid={id ? `icon-category-${id}` : "icon-category-all"}
        disabled={count === 0 && !active}
        className={cn(
          "flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40",
          active ? "dahomey-silver bg-surface-2 font-medium text-foreground" : "text-muted-foreground hover:bg-surface-1 hover:text-foreground",
        )}
      >
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="font-mono text-[11px] text-[var(--faint)]" data-testid={id ? `icon-category-${id}-count` : undefined}>
          {nf.format(count)}
        </span>
      </button>
    </li>
  );
}
