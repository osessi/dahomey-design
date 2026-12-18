"use client";

/**
 * Dither Field demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DitherField } from "@/registry/dahomey/knowns/blocks/backgrounds/dither-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DitherField focus="center" className="h-[520px] w-full" color="primary" shape="waves">
      <Stage title="Une lumière en points tramés" lead="Une source douce rendue en trame ordonnée, nette à toutes les tailles." />
    </DitherField>
  );
}
