"use client";

import { Link } from "@/i18n/navigation";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useCopy } from "@/components/collections/panel-kit";
import { VirtualGrid } from "@/components/collections/virtual-grid";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { soundHref } from "@/lib/item-pages/hrefs";
import { loadSoundIndex } from "@/lib/sounds/data";
import { createSoundSearch } from "@/lib/sounds/search";
import type { SoundCategory, SoundIndex } from "@/lib/sounds/types";
import { cn } from "@/lib/utils";
import { SoundProvider, useSoundSettings } from "@/registry/dahomey/ui/sound/sound-provider";
import { SoundCard } from "./sound-card";
import { SoundUsage } from "./sound-usage";
import { useCatalogPlayer } from "./use-catalog-player";

const nf = new Intl.NumberFormat("fr-FR");

const navButton =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground";

export type SoundCatalogueProps = {
  version: string;
  total: number;
  categories: SoundCategory[];
  credits: Pick<SoundIndex, "packs" | "source"> | null;
};

/** The /sons page: categories, search, a master volume, and a virtualised grid of playable cards. */
export function SoundCatalogue(props: SoundCatalogueProps) {
  return (
    <SoundProvider storageKey="dahomey-sons" defaultVolume={0.8}>
      <Catalogue {...props} />
    </SoundProvider>
  );
}

function Catalogue({ version, total, categories, credits }: SoundCatalogueProps) {
  const [index, setIndex] = useState<SoundIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const player = useCatalogPlayer();
  const { copied, copy } = useCopy();
  const onCopy = useCallback((key: string, text: string) => void copy(key, text), [copy]);

  // State from the URL once mounted (the page is static).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the browser after hydration */
    setQuery(params.get("q") ?? "");
    setCategory(params.get("categorie"));
    /* eslint-enable react-hooks/set-state-in-effect */
    loadSoundIndex(version).then(setIndex, () => setFailed(true));
  }, [version]);

  // Keep the URL shareable.
  useEffect(() => {
    if (!index) return;
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("categorie", category);
    const search = params.toString();
    window.history.replaceState(window.history.state, "", search ? `?${search}` : window.location.pathname);
    // The sidebar lights the row of the category shown.
    window.dispatchEvent(new Event("dh:search"));
  }, [index, query, category]);

  const search = useMemo(() => (index ? createSoundSearch(index) : null), [index]);
  const cats = index?.categories ?? categories;

  const { counts, visible, matching } = useMemo(() => {
    if (!index) return { counts: null, visible: [] as number[], matching: 0 };
    const found = search?.(deferredQuery) ?? index.sounds.map((_, i) => i);
    const counts = new Map<number, number>();
    for (const i of found) counts.set(index.sounds[i].cat, (counts.get(index.sounds[i].cat) ?? 0) + 1);
    const at = category ? index.categories.findIndex((c) => c.id === category) : -1;
    return { counts, visible: at >= 0 ? found.filter((i) => index.sounds[i].cat === at) : found, matching: found.length };
  }, [index, search, deferredQuery, category]);

  const current = cats.find((c) => c.id === category);
  const q = query.trim();

  return (
    <CatalogLayout
      panel={
        <CollectionPanel
          title="Catégories"
          summary={current?.fr ?? "Toutes"}
          footer={
            <Link href="#utiliser" className={navButton}>
              Utiliser un son
            </Link>
          }
        >
          <ul className="grid gap-px" aria-label="Catégories">
            {[null, ...cats].map((c) => {
              const n = c ? (counts ? (counts.get(cats.indexOf(c)) ?? 0) : c.count) : index ? matching : total;
              return (
                <li key={c?.id ?? "all"}>
                  <button
                    type="button"
                    aria-pressed={category === (c?.id ?? null)}
                    data-testid={`sound-cat-${c?.id ?? "all"}`}
                    onClick={() => setCategory(c?.id ?? null)}
                    className={cn(navButton, c && n === 0 && "opacity-50")}
                  >
                    <span className="min-w-0 flex-1 truncate">{c ? c.fr : "Toutes"}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{nf.format(n)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </CollectionPanel>
      }
    >
      <header className="mb-6 grid gap-4">
        <div>
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Sons</h1>
          <p className="mt-1.5 max-w-[680px] text-muted-foreground">
            <span className="font-mono text-foreground" data-testid="sound-total">
              {nf.format(total)}
            </span>{" "}
            sons d&apos;interface, d&apos;impacts, de pas, de jingles et de voix, à écouter ici et à installer un par un. Chacun
            s&apos;installe avec sa commande, se joue avec <code className="font-mono text-foreground">useSound</code> et suit le volume
            global de la page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-1 px-3 sm:max-w-[360px]">
            <span className="sr-only">Rechercher un son</span>
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 text-(--faint)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : clic, porte, victoire, laser…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-(--faint)"
              data-testid="sound-search"
            />
          </label>
          <VolumeControl />
        </div>
      </header>

      <section aria-label="Sons" className="min-w-0">
        <p className="sr-only" aria-live="polite">
          {index ? `${visible.length} sons affichés` : ""}
        </p>
        <p className="mb-3 text-[13px] text-muted-foreground" data-testid="sound-count">
          {index
            ? `${nf.format(visible.length)} son${visible.length > 1 ? "s" : ""}${q ? ` pour « ${q} »` : ""}${current ? ` · ${current.fr}` : ""}`
            : failed
              ? "Les sons n'ont pas pu être chargés."
              : "Chargement des sons…"}
        </p>
        {index ? (
          visible.length > 0 ? (
            <VirtualGrid
              count={visible.length}
              cellWidth={220}
              cellHeight={148}
              label={`${visible.length} sons`}
              testId="sound-grid"
              renderTile={(k) => {
                const sound = index.sounds[visible[k]];
                return <SoundCard sound={sound} category={index.categories[sound.cat]?.fr ?? ""} player={player} copied={copied} onCopy={onCopy} href={soundHref(sound.slug)} />;
              }}
            />
          ) : (
            <p className="rounded-xl bg-surface-1 px-4 py-12 text-center text-muted-foreground">
              Aucun son pour « {q} ». Essaie un mot comme clic, erreur, pas, porte ou victoire, en français ou en anglais.
            </p>
          )
        ) : (
          <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="h-[148px] rounded-xl bg-surface-1" />
            ))}
          </div>
        )}
      </section>

      <SoundUsage credits={credits} />
    </CatalogLayout>
  );
}

/** The page's master volume and mute switch (remembered for the next visit). */
function VolumeControl() {
  const { volume, muted, setVolume, setMuted } = useSoundSettings();
  const off = muted || volume === 0;
  return (
    <div className="flex h-9 items-center gap-1 rounded-lg bg-surface-1 pr-3 pl-1" data-testid="sound-volume">
      <button
        type="button"
        aria-pressed={off}
        aria-label={off ? "Rétablir le son" : "Couper le son"}
        title={off ? "Rétablir le son" : "Couper le son"}
        onClick={() => {
          if (volume === 0) setVolume(0.8);
          setMuted(!muted && volume > 0);
        }}
        className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
        data-testid="sound-mute"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
          {off ? <path d="m16 9.5 5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
        </svg>
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={Math.round((muted ? 0 : volume) * 100)}
        onChange={(e) => {
          const v = Number(e.target.value) / 100;
          setVolume(v);
          setMuted(v === 0);
        }}
        aria-label="Volume"
        aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)} %`}
        className="dh-sound-range h-1 w-24 cursor-pointer accent-[var(--primary)]"
      />
    </div>
  );
}
