"use client";

/**
 * ASCII Field demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AsciiField } from "@/registry/dahomey/knowns/blocks/backgrounds/ascii-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <AsciiField focus="band" className="h-[520px] w-full" color="primary" intensity={1.4}>
      <Stage title="Des caractères qui suivent le pointeur" lead="Un champ de glyphes monospace qui se resserre autour de la main, puis se relâche." />
    </AsciiField>
  );
}
