"use client";

/**
 * Histogram with density demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { scienceRenders } from "@/registry/dahomey/klar/specimens/advanced/science";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = scienceRenders["sci-histogram-density"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
