"use client";

/**
 * Correlation matrix demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { financeRenders } from "@/registry/dahomey/klar/specimens/advanced/finance";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = financeRenders["fin-correlation"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
