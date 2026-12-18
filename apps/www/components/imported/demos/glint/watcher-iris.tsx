"use client";

/**
 * Watcher Iris demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { WatcherIris } from "@/registry/dahomey/glint/watcher-iris";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <WatcherIris {...p} />
      <Title>Watcher Iris</Title>
    </>
  );
}
