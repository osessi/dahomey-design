"use client";

/**
 * Skeleton demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Skeleton } from "@/registry/dahomey/neumorphism/skeleton";

export default function Example() {
  return (
    <div aria-busy="true">
      <span className="sr-only">Loading profile</span>
      <Skeleton className="h-4 w-40" />
    </div>
  );
}