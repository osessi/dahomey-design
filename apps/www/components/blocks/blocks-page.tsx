"use client";

import { Link } from "@/i18n/navigation";
import { useMemo, useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { CodeView } from "@/components/site/code-view";
import { CopyButton } from "@/components/site/copy-button";
import type { CodeLine } from "@/components/site/highlight";
import { BLOCK_FAMILIES, BLOCK_FAMILY_LABELS, BLOCKS, countByFamily, type BlockEntry, type BlockFamily } from "@/lib/blocks/catalog";
import { blockHref } from "@/lib/item-pages/hrefs";
import { installCommand, itemUrl } from "@/lib/site/install";
import { BLOCK_DEMOS } from "./demos";
import { DEVICES, DeviceFrame, type Device } from "./device-frame";

export type BlockSource = { slug: string; code: string; lines: CodeLine[]; target: string };

const navButton =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left whitespace-nowrap text-muted-foreground transition-colors duration-200 outline-none hover:bg-surface-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none aria-pressed:bg-surface-2 aria-pressed:font-medium aria-pressed:text-foreground";

const DEVICE_OPTIONS = [
  { value: "fit", label: "Ajusté" },
  { value: "desktop", label: "Bureau" },
  { value: "tablet", label: "Tablette" },
  { value: "mobile", label: "Mobile" },
] as const;
const VIEW_OPTIONS = [
  { value: "preview", label: "Aperçu" },
  { value: "code", label: "Code" },
] as const;

/** One block live at a chosen width, its code and install command. `page`: on the block's own page (title as h1, no link). */
export function BlockCard({ block, source, page = false }: { block: BlockEntry; source: BlockSource; page?: boolean }) {
  // Layout blocks open at a device width; small pieces fit the column at 1:1.
  const initial = block.device ?? (block.family === "signatures" || block.family === "menus" ? "fit" : "desktop");
  const [width, setWidth] = useState<number | null>(initial === "fit" ? null : DEVICES[initial]);
  const [view, setView] = useState<"preview" | "code">("preview");
  const Demo = BLOCK_DEMOS[block.slug];
  const command = installCommand("pnpm", block.slug, { url: true });
  const shownDevice: Device | "fit" | "custom" = width === null ? "fit" : ((Object.keys(DEVICES) as Device[]).find((d) => DEVICES[d] === width) ?? "custom");

  return (
    <section id={block.slug} aria-labelledby={`${block.slug}-titre`} data-testid="block-card" data-family={block.family} className="min-w-0 scroll-mt-20">
      <header className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 max-w-[640px]">
          <p className="font-mono text-[11px] tracking-[0.08em] text-(--faint) uppercase">{BLOCK_FAMILY_LABELS[block.family]}</p>
          {page ? (
            <h1 id={`${block.slug}-titre`} className="mt-1 text-[30px] leading-tight font-semibold tracking-[-0.03em]">
              {block.title}
            </h1>
          ) : (
            <h2 id={`${block.slug}-titre`} className="mt-1 text-[20px] font-semibold tracking-[-0.02em]">
              <Link href={blockHref(block.slug)} className="underline-offset-4 hover:underline focus-visible:underline" data-testid="block-link">
                {block.title}
              </Link>
            </h2>
          )}
          <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{block.lead}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Affichage" options={VIEW_OPTIONS} value={view} onChange={setView} />
          {view === "preview" ? (
            <Segmented
              label="Largeur"
              options={DEVICE_OPTIONS}
              value={shownDevice === "custom" ? "fit" : shownDevice}
              onChange={(d) => setWidth(d === "fit" ? null : DEVICES[d])}
            />
          ) : null}
        </div>
      </header>

      <div className="rounded-xl bg-surface-1 p-1.5">
        {view === "preview" ? (
          <>
            <DeviceFrame width={width} onWidth={setWidth} height={block.height}>
              {Demo ? <Demo /> : null}
            </DeviceFrame>
            <p className="px-2 pt-1.5 pb-0.5 font-mono text-[11px] text-(--faint)" aria-live="polite">
              {width === null ? "Largeur de la colonne" : `${width} px`}
            </p>
          </>
        ) : (
          <div className="overflow-hidden rounded-lg bg-surface-2">
            <div className="flex h-10 items-center gap-2 px-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-(--faint)">{source.target}</span>
              <CopyButton text={source.code} label={`Copier le code de ${block.title}`} caption="Copier le code" className="h-7" />
            </div>
            <CodeView lines={source.lines} className="max-h-[520px] overflow-auto px-4 pb-4 text-[12.5px]" />
          </div>
        )}
        <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-surface-2 py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-muted-foreground" title={itemUrl(block.slug)}>
            {command}
          </code>
          <CopyButton text={command} label={`Copier la commande d'installation de ${block.title}`} caption="Copier" compact className="h-7" />
        </div>
      </div>
    </section>
  );
}

/** The /blocs page: families in the panel, every block live at a chosen width, its code and install command. */
export function BlocksPage({ sources }: { sources: BlockSource[] }) {
  const [family, setFamily] = useState<BlockFamily | null>(null);
  const counts = useMemo(() => countByFamily(), []);
  const shown = family ? BLOCKS.filter((b) => b.family === family) : BLOCKS;
  const bySlug = useMemo(() => new Map(sources.map((s) => [s.slug, s])), [sources]);

  return (
    <CatalogLayout
      panel={
        <CollectionPanel
          title="Familles"
          summary={family ? BLOCK_FAMILY_LABELS[family] : "Toutes"}
          footer={
            <Link href="/docs/installation" className={navButton}>
              Installer un bloc
            </Link>
          }
        >
          <ul className="grid gap-px" aria-label="Familles">
            {[null, ...BLOCK_FAMILIES].map((f) => (
              <li key={f ?? "all"}>
                <button type="button" aria-pressed={family === f} data-testid={`blocks-family-${f ?? "all"}`} onClick={() => setFamily(f)} className={navButton}>
                  <span className="min-w-0 flex-1 truncate">{f ? BLOCK_FAMILY_LABELS[f] : "Toutes"}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{f ? counts[f] : BLOCKS.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </CollectionPanel>
      }
    >
      <header className="mb-8">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Blocs</h1>
        <p className="mt-1.5 max-w-[660px] text-muted-foreground">
          <span className="font-mono text-foreground" data-testid="blocks-count">
            {BLOCKS.length}
          </span>{" "}
          blocs de mise en page et pièces signature, vivants : en-têtes, menus, pieds de page, cadres chanfreinés et boutons animés. Change
          la largeur de l&apos;aperçu, copie le code ou installe-les en une commande, aux couleurs de ton thème.
        </p>
      </header>
      <p className="sr-only" aria-live="polite">
        {shown.length} blocs affichés
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14" data-testid="blocks-list">
        {shown.map((b) => {
          const source = bySlug.get(b.slug);
          return source ? <BlockCard key={b.slug} block={b} source={source} /> : null;
        })}
      </div>
    </CatalogLayout>
  );
}
