"use client";

/**
 * Hover Card demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/dahomey/neumorphism/hover-card";

export default function Example() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#">Aïcha Bello</HoverCardTrigger>
      <HoverCardContent>Product designer based in Seoul.</HoverCardContent>
    </HoverCard>
  );
}