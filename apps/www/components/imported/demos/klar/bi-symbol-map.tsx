"use client";

/**
 * Proportional symbol map demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { biDRenders } from "@/registry/dahomey/klar/specimens/advanced/bi-d";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = biDRenders["bi-symbol-map"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
