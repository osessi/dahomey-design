"use client";

/**
 * Halftone Drift demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HalftoneDrift } from "@/registry/dahomey/knowns/blocks/backgrounds/halftone-drift";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <HalftoneDrift focus="center" className="h-[520px] w-full">
      <Stage title="Une trame qui dérive" lead="Une trame de demi-teintes inclinée dont les points grossissent et rétrécissent." />
    </HalftoneDrift>
  );
}
