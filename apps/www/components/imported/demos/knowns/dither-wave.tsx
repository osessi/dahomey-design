"use client";

/**
 * Dither Wave demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DitherWave } from "@/registry/dahomey/knowns/blocks/backgrounds/dither-wave";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <DitherWave focus="center" className="h-[520px] w-full" level={0.55}>
      <Stage title="Une vague de trame" lead="Une bande de cellules tramées dont le bord ondule doucement." />
    </DitherWave>
  );
}
