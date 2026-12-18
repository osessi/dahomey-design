"use client";

import { Link } from "@/i18n/navigation";
import { useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { BOT_COMBINATIONS, CURATED_BOTS, designFromSeed } from "@/lib/bots/curated";
import { botHref } from "@/lib/item-pages/hrefs";
import { colorProps, randomSeed } from "@/lib/bots/export";
import { formatCount, KIND_LABELS, STATE_LABELS } from "@/lib/bots/labels";
import { cn } from "@/lib/utils";
import { Bot3D } from "@/registry/dahomey/ui/bot-3d/bot-3d";
import { BOT3D_STATES, type Bot3DState } from "@/registry/dahomey/ui/bot-3d/motion";
import { BotEditor, type Draft } from "./bot-editor";

const STATE_OPTIONS = BOT3D_STATES.map((value) => ({ value, label: STATE_LABELS[value] }));
const FIRST = CURATED_BOTS[CURATED_BOTS.length - 1]!;
/** Grid cards stay under 120 px: the light render path (no shadows, fewer pixels and frames). */
const CARD_PX = 104;

const navLink =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground motion-reduce:transition-none";

/** The /bots page: a 3D editor for one bot, and a selection of ready-made agents. */
export function BotsPage() {
  const [draft, setDraft] = useState<Draft>({ seed: FIRST.seed, design: FIRST.design, state: "idle", color: null, accent: null });
  const [gridState, setGridState] = useState<Bot3DState>("idle");

  const curated = (seed: string) => CURATED_BOTS.find((b) => b.seed === seed);

  return (
    <CatalogLayout
      panel={
        <CollectionPanel
          title="Bots"
          footer={
            <div className="grid gap-px">
              <Link href="/docs/components/bot-3d" className={navLink}>
                Composant Bot 3D
              </Link>
              <Link href="/docs/components/bot-avatar" className={navLink}>
                Bot 2D (léger)
              </Link>
            </div>
          }
        >
          <nav aria-label="Sections de la page" className="grid gap-px">
            <a href="#editeur" className={navLink}>
              <span className="flex-1">Éditeur</span>
            </a>
            <a href="#selection" className={navLink}>
              <span className="flex-1">Sélection</span>
              <span className="font-mono text-[11px] text-(--faint)">{CURATED_BOTS.length}</span>
            </a>
          </nav>
        </CollectionPanel>
      }
    >
      <header className="mb-6">
        <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.03em]">Bots</h1>
        <p className="mt-1.5 max-w-[660px] text-muted-foreground">
          Des bots vivants en 3D pour tes agents IA et tes chatbots, dessinés en temps réel par WebGL. Huit corps (orbe, cube,
          drone, blob, androïde, capsule, moniteur, sphère à plaques), chacun avec ses regards et ses accessoires, aux couleurs de ton thème :{" "}
          <span className="font-mono text-foreground" data-testid="bot-combinations">
            {formatCount(BOT_COMBINATIONS)}
          </span>{" "}
          combinaisons. Ils suivent le pointeur des yeux et de la tête, clignent, flottent, et montrent ce que fait l&apos;agent : écoute,
          réflexion, parole.
        </p>
      </header>

      <section id="editeur" aria-labelledby="editeur-titre" className="scroll-mt-20">
        <h2 id="editeur-titre" className="mb-3 text-lg font-semibold tracking-[-0.02em]">
          Éditeur
        </h2>
        <BotEditor
          draft={draft}
          onChange={(next) =>
            // A typed name gives its own bot: a curated agent's design, or the seed's.
            setDraft(next.seed !== draft.seed ? { ...next, design: curated(next.seed)?.design ?? designFromSeed(next.seed) } : next)
          }
          onGenerate={() => {
            const seed = randomSeed();
            setDraft({ ...draft, seed, design: designFromSeed(seed), color: null, accent: null });
          }}
        />
      </section>

      <section id="selection" aria-labelledby="selection-titre" className="mt-12 scroll-mt-20">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="selection-titre" className="text-lg font-semibold tracking-[-0.02em]">
            Sélection <span className="font-mono text-sm font-normal text-(--faint)">{CURATED_BOTS.length}</span>
          </h2>
          <Segmented label="État de la sélection" options={STATE_OPTIONS} value={gridState} onChange={setGridState} />
        </div>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]" data-testid="bot-grid">
          {CURATED_BOTS.map((bot) => {
            const current = draft.seed === bot.seed;
            const { color, accent } = colorProps(bot.design, { color: null, accent: null });
            return (
              <li key={bot.seed} data-testid="bot-card" data-seed={bot.seed} data-kind={bot.design.kind}>
                <Link
                  href={botHref(bot.seed)}
                  className={cn(
                    "grid w-full justify-items-center gap-2 rounded-xl bg-surface-1 p-3 pb-4 text-center outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    current && "bg-surface-2",
                  )}
                >
                  <Bot3D
                    kind={bot.design.kind}
                    eyes={bot.design.eyes}
                    accessory={bot.design.accessory}
                    variant={bot.design.variant}
                    color={color}
                    accent={accent}
                    state={gridState}
                    size={CARD_PX}
                    fallbackSrc={`/bots3d/${bot.design.kind}.png`}
                  />
                  <span className="grid gap-0.5">
                    <span className="text-[13px] font-medium">{bot.seed}</span>
                    <span className="text-[11px] text-muted-foreground">{bot.role}</span>
                    <span className="font-mono text-[10px] text-(--faint)">{KIND_LABELS[bot.design.kind]}</span>
                  </span>
                  <span className="sr-only">, ouvrir sa page</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </CatalogLayout>
  );
}
