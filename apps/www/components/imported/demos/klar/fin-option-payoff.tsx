"use client";

/**
 * Option payoff diagram demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { financeBRenders } from "@/registry/dahomey/klar/specimens/advanced/finance-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = financeBRenders["fin-option-payoff"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
