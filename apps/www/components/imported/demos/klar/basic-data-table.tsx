"use client";

/**
 * Data table with inline charts demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { basicRendersB } from "@/registry/dahomey/klar/specimens/advanced/basic-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = basicRendersB["basic-data-table"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
