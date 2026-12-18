"use client";

/**
 * File Pocket demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { FilePocket } from "@/registry/dahomey/glint/file-pocket";

const photos = demoImages(3, 300, 360).map((src) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img key={src} src={src} alt="" draggable={false} className="size-full object-cover p-[6%] pb-[22%]" />
));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="pt-24">
      <FilePocket items={photos} {...p} />
    </div>
  );
}
