"use client";

/**
 * Bento Builder demo, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BentoGrid } from "@/registry/dahomey/cojeev/ui/bento-grid";
import { BentoBuilder } from "@/registry/dahomey/cojeev/ui/bento-builder";
import { generateBento } from "@/registry/dahomey/cojeev/lib/bento-layout";
import type { ExampleProps } from "./types";

export function BentoExample({
  variant = "classic",
  compact = false,
}: ExampleProps) {
  const treatment = variant === "interlock" ? "interlock" : "classic";
  return compact ? (
    <BentoGrid layout={generateBento()} variant={treatment} />
  ) : (
    <BentoBuilder initialVariant={treatment} />
  );
}

export default BentoExample;
