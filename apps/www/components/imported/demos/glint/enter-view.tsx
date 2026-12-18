"use client";

/**
 * Enter View demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react";
import { EnterView } from "@/registry/dahomey/glint/enter-view";

const features = [
  { title: "Ship faster", body: "Drop-in pieces that already look finished.", tint: "from-brand-3/40 to-brand-3" },
  { title: "Own the code", body: "Copy it in, change anything, no runtime to fight.", tint: "from-brand-3/40 to-primary" },
  { title: "Motion by default", body: "Every reveal is tuned to feel calm, not busy.", tint: "from-brand-2/40 to-brand-2" },
  { title: "Themeable", body: "Built on tokens, so light and dark just work.", tint: "from-primary/25 to-primary" },
  { title: "Accessible", body: "Reduced motion is respected everywhere.", tint: "from-destructive/40 to-brand-2" },
];

export default function Demo(p: Record<string, unknown>) {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div
      key={JSON.stringify(p)}
      ref={scroller}
      className="relative h-[26rem] w-[min(32rem,100%)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-background/60 p-6 [scrollbar-width:thin]"
    >
      <EnterView {...p} scrollContainerRef={scroller}>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Scroll inside ↓</p>
        <h3 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Enter View</h3>
      </EnterView>
      <div className="mt-6 space-y-4">
        {features.map((f) => (
          <EnterView key={f.title} {...p} scrollContainerRef={scroller}>
            <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <div className={`size-12 shrink-0 rounded-xl bg-gradient-to-br ${f.tint}`} />
              <div>
                <h4 className="font-semibold text-foreground">{f.title}</h4>
                <p className="text-sm text-muted-foreground">{f.body}</p>
              </div>
            </div>
          </EnterView>
        ))}
        <EnterView {...p} scrollContainerRef={scroller}>
          <div className="rounded-2xl bg-gradient-to-br from-brand-3/40 to-brand-3/70 p-6 text-center text-lg font-semibold text-foreground">
            You made it to the end.
          </div>
        </EnterView>
      </div>
    </div>
  );
}
