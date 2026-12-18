"use client";

/**
 * Plan flow ribbons demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { renders } from "@/registry/dahomey/klar/specimens/scenes/recur";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = renders["plan-flow"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
