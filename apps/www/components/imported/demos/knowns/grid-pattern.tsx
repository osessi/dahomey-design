"use client";

/**
 * Grid Pattern demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GridPattern } from "@/registry/dahomey/knowns/blocks/backgrounds/grid-pattern";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <GridPattern focus="center" className="h-[520px] w-full">
      <Stage title="Une grille au trait" lead="Un quadrillage fin dont quelques cases allumées échangent leur place." />
    </GridPattern>
  );
}
