"use client";

/**
 * Contours demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Contours } from "@/registry/dahomey/knowns/blocks/backgrounds/contours";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <Contours focus="center" className="h-[520px] w-full">
      <Stage title="Un relief qui respire" lead="Des lignes de niveau sur un terrain qui monte et descend lentement." />
    </Contours>
  );
}
