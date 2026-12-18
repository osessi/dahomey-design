"use client";

/**
 * Bland–Altman plot demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { scienceBRenders } from "@/registry/dahomey/klar/specimens/advanced/science-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = scienceBRenders["sci-bland-altman"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
