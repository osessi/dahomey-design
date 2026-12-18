"use client";

/**
 * Clustered heatmap demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { scienceCRenders } from "@/registry/dahomey/klar/specimens/advanced/science-c";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = scienceCRenders["sci-clustered-heatmap"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
