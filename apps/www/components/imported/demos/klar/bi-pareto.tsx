"use client";

/**
 * Pareto chart demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { biRenders } from "@/registry/dahomey/klar/specimens/advanced/bi";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = biRenders["bi-pareto"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
