"use client";

/**
 * Lens Cursor demo, from Furin (https://furin.dev).
 * Copyright (c) 2026 Marcelo Treviño Velázquez. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The lens over its own scene (grid, shapes and fine text, as on the source's page), with a title.
import { LensCursor } from "@/registry/dahomey/furin/lens-cursor/LensCursor";

export default function Preview() {
  return (
    <div className="h-72 w-full max-w-md overflow-hidden rounded-xl">
      <LensCursor scene>Passez la loupe</LensCursor>
    </div>
  );
}
