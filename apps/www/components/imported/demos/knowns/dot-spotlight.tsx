"use client";

/**
 * Dot Spotlight demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DotSpotlight } from "@/registry/dahomey/knowns/blocks/backgrounds/dot-spotlight";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DotSpotlight focus="center" className="h-[520px] w-full" color="primary" rest={{ x: 26, y: 38 }} radius={360} intensity={1.4}>
      <Stage title="Un projecteur sur la grille" lead="Une grille de points discrète qu'une lumière douce soulève sous le pointeur." />
    </DotSpotlight>
  );
}
