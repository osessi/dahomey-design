"use client";

/**
 * Scroll Area demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScrollArea } from "@/registry/dahomey/glint/scroll-area";

const tags = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`);
const swatches = [
  "from-brand-3/40 to-brand-3",
  "from-brand-3/40 to-primary",
  "from-brand-2/40 to-brand-2",
  "from-primary/25 to-primary",
  "from-destructive/40 to-destructive",
  "from-brand-3/25 to-brand-3",
  "from-brand-2/40 to-brand-2",
  "from-primary/25 to-brand-3",
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-start justify-center gap-6 px-4">
      <ScrollArea {...p} aria-label="Releases" className="h-72 w-52 rounded-2xl border border-border bg-card shadow-xl">
        <div className="p-4">
          <p className="mb-3 text-sm font-semibold text-foreground">Releases</p>
          {tags.map((t) => (
            <div key={t} className="border-b border-border py-2 text-sm text-muted-foreground last:border-0">
              {t}
            </div>
          ))}
        </div>
      </ScrollArea>
      <ScrollArea
        orientation="horizontal"
        type={p.type as "hover" | "scroll" | "always"}
        aria-label="Palettes"
        className="w-80 rounded-2xl border border-border bg-card shadow-xl"
      >
        <div className="flex gap-3 p-4 pb-5">
          {swatches.map((s, i) => (
            <figure key={s} className="w-28 shrink-0">
              <div className={`aspect-[3/4] rounded-xl bg-linear-to-br ${s}`} />
              <figcaption className="mt-2 text-xs text-muted-foreground">Palette {i + 1}</figcaption>
            </figure>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
