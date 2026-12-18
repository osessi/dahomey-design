"use client";

/**
 * Small multiples demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { basicCRenders } from "@/registry/dahomey/klar/specimens/advanced/basic-c";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = basicCRenders["basic-small-multiples"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
