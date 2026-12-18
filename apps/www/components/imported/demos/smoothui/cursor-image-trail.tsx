"use client";

/**
 * Cursor Image Trail demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import CursorImageTrail from "@/registry/dahomey/smoothui/cursor-image-trail";

import { GALLERY_ART } from "./_gallery-art";

const trailImages = [
  GALLERY_ART.alpine,
  GALLERY_ART.cinema,
  GALLERY_ART.dawn,
  GALLERY_ART.canyon,
];

export default function CursorImageTrailDemo() {
  return (
    <CursorImageTrail
      className="flex h-80 w-full items-center justify-center rounded-2xl border border-foreground/10 bg-background"
      images={trailImages}
    >
      <span className="sr-only">
        Move the pointer to reveal the photographs.
      </span>
    </CursorImageTrail>
  );
}
