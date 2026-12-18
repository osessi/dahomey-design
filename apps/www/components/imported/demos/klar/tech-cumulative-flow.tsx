"use client";

/**
 * Cumulative flow diagram demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { techBRenders } from "@/registry/dahomey/klar/specimens/advanced/tech-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = techBRenders["tech-cumulative-flow"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
