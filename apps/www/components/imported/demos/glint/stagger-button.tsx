"use client";

/**
 * Stagger Button demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StaggerButton } from "@/registry/dahomey/glint/stagger-button";

export default function Demo(p: Record<string, unknown>) {
  return <StaggerButton {...p}>{typeof p.children === "string" ? p.children : "Explore the docs"}</StaggerButton>;
}
