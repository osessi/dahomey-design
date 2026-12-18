"use client";

/**
 * Memories Card (Motion), from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  MemoriesCard,
  MemoryItem,
} from "../blocks/motion/MemoriesCardBlock";
import { accentStyle } from "../lib/accent";
import { useState } from "react";

const sampleMemories: MemoryItem[] = [
  {
    id: "m1",
    tag: "Highlight",
    title: "Alpine Forest Lake",
    location: "Swiss Alps",
    date: "Oct 2025",
    description:
      "Serene pine forests reflecting over calm turquoise mountain waters at sunrise.",
    image:
      "/demo-media/render-cowrie.webp",
  },
  {
    id: "m2",
    tag: "Expedition",
    title: "Dolomites Alpine Ridge",
    location: "South Tyrol, Italy",
    date: "Aug 2025",
    description:
      "Reaching the summit just as the morning sun cast jagged shadows across the limestone peaks.",
    image:
      "/demo-media/render-bot-cube.webp",
  },
  {
    id: "m3",
    tag: "Sanctuary",
    title: "Emerald Forest Stream",
    location: "Pacific Northwest",
    date: "Jul 2025",
    description:
      "A tranquil river winding through dense ancient rainforests and mossy rocks.",
    image:
      "/demo-media/render-bell.webp",
  },
  {
    id: "m4",
    tag: "Wilderness",
    title: "Cascading Mountain Falls",
    location: "Alberta, Canada",
    date: "Jun 2025",
    description:
      "Fresh mountain spring water cascading through untouched wilderness slopes.",
    image:
      "/demo-media/render-cowrie.webp",
  },
];

export default function MemoriesCardMotionDemo({
  itemSet = "full",
  showIndex = false,
  color = "primary",
}: {
  /** "minimal" strips the optional tag/location/date/description fields. */
  itemSet?: "full" | "minimal";
  /** Renders an onCardChange readout under the deck. */
  showIndex?: boolean;
  /** Accent from the gallery's colour picker. */
  color?: string;
}) {
  const items =
    itemSet === "minimal"
      ? sampleMemories.map(({ id, title, image }) => ({ id, title, image }))
      : sampleMemories;

  const [activeIndex, setActiveIndex] = useState(0);

  return (
    // MemoriesCard is already written against --primary (active ring, tag pill,
    // date/location icons, reset button), so repointing the token recolours it.
    <div
      style={accentStyle(color)}
      className="w-full flex flex-col items-center justify-center bg-muted/40 py-8 sm:py-12 px-4 md:px-8 relative overflow-hidden min-h-[600px] rounded-xl transition-colors duration-300"
    >
      {/* Ambient Radial Backglow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-2/3 bg-primary/5 dark:bg-primary/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="w-full max-w-4xl mx-auto relative z-10">
        <MemoriesCard
          key={itemSet}
          items={items}
          onCardChange={showIndex ? setActiveIndex : undefined}
        />
      </div>

      {showIndex && (
        <p className="relative z-10 mt-6 text-sm font-semibold text-muted-foreground tabular-nums">
          onCardChange → index {activeIndex+1}
        </p>
      )}
    </div>
  );
}
