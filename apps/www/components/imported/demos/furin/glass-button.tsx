"use client";

/**
 * Glass Button demo, from Furin (https://furin.dev).
 * Copyright (c) 2026 Marcelo Treviño Velázquez. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The glass button refracts what is behind it: shown over one of Dahomey's photos (the source's demo uses its scene of coloured blobs).
import { GlassButton } from "@/registry/dahomey/furin/glass-button/GlassButton";

export default function Preview() {
  return (
    <div className="relative grid h-64 w-full max-w-md place-items-center overflow-hidden rounded-xl">
      <img src="/demo-media/photos/ganvie-pirogue.webp" alt="" className="absolute inset-0 size-full object-cover" />
      <GlassButton>Réserver la visite</GlassButton>
    </div>
  );
}
