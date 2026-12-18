"use client";

/**
 * Perspective Grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PerspectiveGrid } from "@/registry/dahomey/knowns/blocks/backgrounds/perspective-grid";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <PerspectiveGrid focus="center" className="h-[520px] w-full">
      <Stage title="Un sol qui file vers l'horizon" lead="Une grille en perspective qui avance vers vous et s'efface au loin." />
    </PerspectiveGrid>
  );
}
