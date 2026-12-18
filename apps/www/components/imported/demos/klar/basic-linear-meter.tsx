"use client";

/**
 * Linear meter demo, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { basicRendersB } from "@/registry/dahomey/klar/specimens/advanced/basic-b";
import { KlarScope } from "@/registry/dahomey/klar/specimens/scope";

const Scene = basicRendersB["basic-linear-meter"];

export default function Preview() {
  return (
    <KlarScope>
      <Scene />
    </KlarScope>
  );
}
