"use client";

/**
 * Adjacency matrix demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { techCRenders } from "@/registry/dahomey/klar/specimens/advanced/tech-c";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = techCRenders["tech-adjacency-matrix"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
