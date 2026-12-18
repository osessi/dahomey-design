"use client";

/**
 * Deck Cycle demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/* eslint-disable @next/next/no-img-element */

import { demoImages } from "./_demo-kit";
import { DeckCycle } from "@/registry/dahomey/glint/deck-cycle";

const images = demoImages(4, 700, 460);
const cards = [
  ["Smooth", "Springs all the way down"],
  ["Reliable", "Tested on every device"],
  ["Customizable", "Every prop is yours"],
  ["Fast", "60fps, zero jank"],
].map(([title, body], i) => (
  <div key={title} className="flex size-full flex-col">
    <div className="flex items-center gap-2 border-b border-border px-3 py-2">
      <span className="size-2.5 rounded-full bg-destructive/56" />
      <span className="size-2.5 rounded-full bg-primary/56" />
      <span className="size-2.5 rounded-full bg-brand-3/56" />
      <span className="ml-2 text-sm font-medium text-foreground">{title}</span>
    </div>
    <div className="relative flex-1">
      <img src={images[i]} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
      <p className="absolute bottom-3 left-4 text-sm text-background/85">{body}</p>
    </div>
  </div>
));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="translate-y-8">
      <DeckCycle cards={cards} {...p} />
    </div>
  );
}
