"use client";

/**
 * Wipe Menu demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { WipeMenu } from "@/registry/dahomey/glint/wipe-menu";

const images = demoImages(4, 480, 240);
const items = ["Work", "Studio", "Journal", "Contact"].map((label, i) => ({ label, image: images[i] }));

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="h-[24rem] w-full max-w-5xl">
      <WipeMenu items={items} {...p} />
    </div>
  );
}
