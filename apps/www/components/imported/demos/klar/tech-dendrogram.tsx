"use client";

/**
 * Radial dendrogram demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { techRenders } from "@/registry/dahomey/klar/specimens/advanced/tech";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = techRenders["tech-dendrogram"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
