"use client";

/**
 * Snap Crop demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { demoImages } from "./_demo-kit";
import { SnapCrop, type CropRect } from "@/registry/dahomey/glint/snap-crop";

const [photo] = demoImages(1, 1600, 1000);

export default function Demo(p: Record<string, unknown>) {
  const [crop, setCrop] = useState<CropRect | null>(null);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3 px-4">
      <SnapCrop src={photo} alt="Sample photo" {...p} onChange={setCrop} />
      <p className="font-mono text-xs text-muted-foreground">
        {crop ? `x ${crop.x} · y ${crop.y} · ${crop.width} × ${crop.height}` : "Drag the corners or the frame. Edges snap to thirds and center."}
      </p>
    </div>
  );
}
