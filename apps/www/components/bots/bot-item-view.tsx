"use client";

import { useMemo, useState } from "react";
import { ItemFrame } from "@/components/site/item-frame";
import { CURATED_BOTS, designFromSeed } from "@/lib/bots/curated";
import { randomSeed } from "@/lib/bots/export";
import { KIND_LABELS } from "@/lib/bots/labels";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { botHref } from "@/lib/item-pages/hrefs";
import { BotEditor, type Draft } from "./bot-editor";

/** One curated bot's page: the editor set on this agent, then the other agents. */
export function BotItemView({ around }: { around: ItemPageNeighbours }) {
  const byHref = useMemo(() => new Map(CURATED_BOTS.map((b) => [botHref(b.seed), b])), []);
  const bot = byHref.get(around.entry.href)!;
  const [draft, setDraft] = useState<Draft>({ seed: bot.seed, design: bot.design, state: "idle", color: null, accent: null });
  const curated = (seed: string) => CURATED_BOTS.find((b) => b.seed === seed);
  return (
    <ItemFrame
      catalogue={{ href: "/bots", label: "Bots" }}
      around={around}
      thumb={(href) => {
        const b = byHref.get(href);
        // eslint-disable-next-line @next/next/no-img-element -- static renders of the bodies
        return b ? <img src={`/bots3d/${b.design.kind}.png`} alt="" loading="lazy" decoding="async" className="size-full object-contain p-3" /> : null;
      }}
    >
      <header className="mb-5 max-w-[760px]">
        <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.03em]">{bot.seed}</h1>
        <p className="mt-1.5 text-muted-foreground">
          Un agent « {bot.role} », corps {KIND_LABELS[bot.design.kind].toLowerCase()}, aux couleurs de ton thème. Il suit le pointeur des yeux et de
          la tête, cligne, flotte et montre ce que fait l&apos;agent : écoute, réflexion, parole. Change son corps, ses yeux ou ses couleurs, puis
          copie son code ou télécharge-le en PNG.
        </p>
      </header>
      <BotEditor
        draft={draft}
        onChange={(next) => setDraft(next.seed !== draft.seed ? { ...next, design: curated(next.seed)?.design ?? designFromSeed(next.seed) } : next)}
        onGenerate={() => {
          const seed = randomSeed();
          setDraft({ ...draft, seed, design: designFromSeed(seed), color: null, accent: null });
        }}
      />
    </ItemFrame>
  );
}
