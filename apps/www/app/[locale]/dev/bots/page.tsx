"use client";

import { useEffect, useSyncExternalStore } from "react";

import { BOT3D_ACCESSORIES_FOR, BOT3D_EYES_FOR, BOT3D_KINDS, BOT3D_STATES, Bot3D, cssColor, renderBotPng, type Bot3DAccessory, type Bot3DEyes, type Bot3DKind } from "@/registry/dahomey/ui/bot-3d/bot-3d";

/**
 * Bot lab (/dev/bots): every body in every state, large, for close review and captures.
 * Query: `kinds=blob,android`, `eyes=round`, `acc=antenna`, `size=280`, `variant=0.3`,
 * `color=var(--brand-3)`, `accent=var(--primary)`.
 */
export default function BotLab() {
  // The fallback PNGs (public/bots3d) are rendered from the scene through this hook.
  useEffect(() => {
    const el = document.documentElement;
    (window as unknown as { botPng: (kind: Bot3DKind, size: number) => Promise<string | null> }).botPng = async (kind, size) => {
      const blob = await renderBotPng(
        {
          look: { kind, eyes: BOT3D_EYES_FOR[kind][0]!, accessory: BOT3D_ACCESSORIES_FOR[kind][0]!, variant: 0 },
          state: "idle",
          colors: () => ({ primary: cssColor("var(--primary)", el), second: cssColor("var(--brand-2)", el), third: cssColor("var(--brand-3)", el) }),
        },
        size,
      );
      if (!blob) return null;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
    };
  }, []);
  const search = useSyncExternalStore(
    () => () => undefined,
    () => window.location.search,
    () => null,
  );
  if (search === null) return null;
  const q = new URLSearchParams(search);
  const kinds = (q.get("kinds")?.split(",") ?? BOT3D_KINDS) as Bot3DKind[];
  const size = Number(q.get("size") ?? 260);
  const eyes = (q.get("eyes") ?? undefined) as Bot3DEyes | undefined;
  const accessory = (q.get("acc") ?? undefined) as Bot3DAccessory | undefined;
  const variant = Number(q.get("variant") ?? 0);
  const color = q.get("color") ?? undefined;
  const accent = q.get("accent") ?? undefined;
  const states = (q.get("states")?.split(",") ?? BOT3D_STATES) as (typeof BOT3D_STATES)[number][];
  return (
    <main className="grid gap-6 bg-background p-6 text-foreground">
      {kinds.map((kind) => (
        <section key={kind} data-lab-kind={kind} className="grid gap-2">
          <h2 className="font-mono text-xs text-muted-foreground">
            {kind} · {BOT3D_EYES_FOR[kind].join(" / ")}
          </h2>
          <div className="flex flex-wrap gap-3">
            {states.map((state) => (
              <div key={state} className="grid justify-items-center gap-1 rounded-xl bg-surface-1 p-2" data-lab-state={state}>
                <Bot3D
                  kind={kind}
                  eyes={eyes}
                  accessory={accessory}
                  variant={variant}
                  state={state}
                  size={size}
                  color={color}
                  accent={accent}
                  label={`${kind} ${state}`}
                  onClick={() => undefined}
                />
                <span className="font-mono text-[10px] text-muted-foreground">{state}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
