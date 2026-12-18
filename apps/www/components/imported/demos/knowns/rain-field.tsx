"use client";

/**
 * Rain Field demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RainField } from "@/registry/dahomey/knowns/blocks/backgrounds/rain-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <RainField focus="center" className="h-[520px] w-full">
      <Stage title="Une pluie de lumière fine" lead="Des traits qui tombent à des vitesses différentes derrière une trame de points." />
    </RainField>
  );
}
