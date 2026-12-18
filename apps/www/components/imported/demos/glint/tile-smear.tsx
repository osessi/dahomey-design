"use client";

/**
 * Tile Smear demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages, Title } from "./_demo-kit";
import { TileSmear } from "@/registry/dahomey/glint/tile-smear";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <TileSmear imageSrc={demoImages(1, 1600, 1000)[0]} {...p} />
      <div className="pointer-events-none absolute inset-0 bg-foreground/30" />
      <Title>Tile Smear</Title>
    </>
  );
}
