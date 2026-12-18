"use client";

/**
 * Progress demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Progress } from "@/registry/dahomey/neumorphism/progress";

export default function Example() {
  return <Progress value={72} aria-label="File upload" />;
}