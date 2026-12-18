"use client";

/**
 * Bubble chart demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { basicRendersA } from "@/registry/dahomey/klar/specimens/advanced/basic-a";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = basicRendersA["basic-bubble"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
