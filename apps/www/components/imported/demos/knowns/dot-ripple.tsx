"use client";

/**
 * Dot Ripple demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DotRipple } from "@/registry/dahomey/knowns/blocks/backgrounds/dot-ripple";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DotRipple focus="center" className="h-[520px] w-full">
      <Stage title="Deux ondes qui se croisent" lead="Une grille de points agitée par deux ondulations lentes ; le pointeur en ajoute une troisième." />
    </DotRipple>
  );
}
