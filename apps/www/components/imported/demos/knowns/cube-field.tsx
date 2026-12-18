"use client";

/**
 * Cube Field demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CubeField } from "@/registry/dahomey/knowns/blocks/backgrounds/cube-field";
import { Stage } from "./_kit";

export default function Demo() {
  return (
    <CubeField focus="center" className="h-[520px] w-full">
      <Stage title="Des cubes qui se lèvent au passage" lead="Une trame de petits cubes ombrés, soulevés par le pointeur, puis reposés." />
    </CubeField>
  );
}
