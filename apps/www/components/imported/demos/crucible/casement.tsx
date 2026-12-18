"use client";

/**
 * Casement demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Casement, type CasementItem } from "@/registry/dahomey/crucible/casement";

const ITEMS: CasementItem[] = [
  {
    id: "north-facing",
    title: "North-facing study",
    meta: "Interior — 4 min read",
    accent: "var(--primary)",
    action: "Read",
    content: (
      <p>
        Light that never turns harsh. A north window trades brilliance for
        constancy: the same soft, shadowless wash from breakfast to dusk, which is
        why studios and reading rooms have chased it for centuries. Pair it with
        pale walls and the room seems to hold its own quiet daylight long after the
        sun has moved on.
      </p>
    ),
  },
  {
    id: "tide-tables",
    title: "Tide tables",
    meta: "Field notes — 6 min read",
    accent: "var(--brand-3)",
    action: "Read",
    content: (
      <p>
        Two highs, two lows, and a rhythm older than any clock. Learning to read
        the tables turns a coastline into a timetable — when the flats open, when
        the channel fills, when to be somewhere else entirely. The numbers are dry;
        the water they describe is anything but.
      </p>
    ),
  },
  {
    id: "long-exposure",
    title: "Long exposure",
    meta: "Technique — 5 min read",
    accent: "var(--brand-2)",
    action: "Read",
    content: (
      <p>
        Hold the shutter open and time itself becomes the subject. Moving water
        smooths to fog, headlights stretch into ribbons, a crowd dissolves while
        the architecture stays razor-sharp. The trick is subtraction: a tripod, a
        dark filter, and the patience to let a single frame gather thirty seconds of
        the world at once.
      </p>
    ),
  },
  {
    id: "cold-brew",
    title: "Cold brew, slowly",
    meta: "Kitchen — 3 min read",
    accent: "var(--primary)",
    action: "Read",
    content: (
      <p>
        No heat, no rush — just coarse grounds and cold water left to their own
        devices overnight. Time does the extracting, pulling sweetness and body out
        of the beans while leaving the bitterness behind. Strain it once, keep it
        cold, and a week of unhurried mornings is waiting in the jar.
      </p>
    ),
  },
];

export default function CasementDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-5 px-4">
        <Casement items={ITEMS} className="w-full" />
        <p className="text-sm text-muted-foreground">Click a card — it opens in place.</p>
      </div>
    </div>
  );
}
