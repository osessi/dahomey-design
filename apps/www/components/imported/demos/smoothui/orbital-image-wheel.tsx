"use client";

/**
 * Orbital Image Wheel demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { OrbitalImageWheelItem } from "@/registry/dahomey/smoothui/orbital-image-wheel";
import OrbitalImageWheel from "@/registry/dahomey/smoothui/orbital-image-wheel";
import { GALLERY_ART } from "./_gallery-art";

const MOTIFS = [
  "alpine",
  "forest",
  "coast",
  "glacier",
  "terraces",
  "dunes",
  "estuary",
  "river",
] as const;

const items: OrbitalImageWheelItem[] = MOTIFS.map((id) => ({
  alt: GALLERY_ART[id].alt,
  id,
  image: GALLERY_ART[id].src,
  label: id,
}));

export default function OrbitalImageWheelDemo() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 px-4 py-8">
      <OrbitalImageWheel autoRotate autoRotateSpeed={10} items={items} snap />
    </div>
  );
}
