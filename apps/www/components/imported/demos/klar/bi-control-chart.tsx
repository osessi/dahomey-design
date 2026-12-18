"use client";

/**
 * Control chart demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { biBRenders } from "@/registry/dahomey/klar/specimens/advanced/bi-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = biBRenders["bi-control-chart"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
