"use client";

/**
 * Flip Stack demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { FlipStack } from "@/registry/dahomey/glint/flip-stack";

const photos = demoImages(5, 520, 640);
const cards = [
  ["Kyoto", "Autumn in Arashiyama", "01"],
  ["Lofoten", "Fishing huts at dusk", "02"],
  ["Lisbon", "Tram 28, Alfama", "03"],
  ["Oaxaca", "Mercado de Abastos", "04"],
  ["Reykjavík", "Harpa in blue hour", "05"],
].map(([city, caption, n], i) => (
  <div key={city} className="relative size-full bg-card">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={photos[i]} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/5 to-transparent" />
    <span className="absolute right-3 top-3 rounded-full bg-foreground/40 px-2 py-0.5 font-mono text-[11px] text-background/90 backdrop-blur">{n} / 05</span>
    <div className="absolute inset-x-4 bottom-4 text-background">
      <p className="text-2xl font-semibold tracking-tight">{city}</p>
      <p className="text-sm text-background/70">{caption}</p>
    </div>
  </div>
));

const back = (
  <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_30%_20%,var(--primary),#0b0b12_70%)] text-background">
    <div className="text-center">
      <p className="text-xs uppercase tracking-[.4em] text-background/50">Postcards</p>
      <p className="mt-2 font-serif text-3xl italic">Wish you were here</p>
    </div>
  </div>
);

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="mt-8 flex flex-col items-center gap-6">
      <FlipStack cards={cards} back={back} {...p} />
      <p className="text-sm text-muted-foreground">Click the stack to flip</p>
    </div>
  );
}
