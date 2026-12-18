"use client";

/**
 * 24-hour radial clock demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { renders } from "@/registry/dahomey/klar/specimens/scenes/fieldstone";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = renders["radial-clock"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
