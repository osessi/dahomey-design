"use client";

/**
 * Marquee demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Marquee } from "@/registry/dahomey/neumorphism/marquee";

export default function Example() {
  return <Marquee items={["Raised surfaces", "Inset fields", "Soft shadows"]} label="Style features" />;
}