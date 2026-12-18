"use client";

/**
 * Variance chart (IBCS) demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { biCRenders } from "@/registry/dahomey/klar/specimens/advanced/bi-c";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = biCRenders["bi-variance"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
