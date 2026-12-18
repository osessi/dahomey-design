"use client";

/**
 * Model-ops KPI strip demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { renders } from "@/registry/dahomey/klar/specimens/scenes/synapse";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = renders["synapse-kpis"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
