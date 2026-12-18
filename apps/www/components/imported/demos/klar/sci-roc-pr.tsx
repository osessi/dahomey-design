"use client";

/**
 * ROC and precision–recall curves demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { scienceERenders } from "@/registry/dahomey/klar/specimens/advanced/science-e";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = scienceERenders["sci-roc-pr"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
