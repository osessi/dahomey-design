"use client";

/**
 * Menu de préférences à cocher demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react";
import { PreviewOpen } from "@/registry/dahomey/watermelon/kit/preview-open";

function PreviewStage({ children }: { children: ReactNode }) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setFrame} className="relative isolate flex h-[520px] w-[680px] items-start justify-center pt-8">
      {frame ? <PreviewOpen.Provider value={frame}>{children}</PreviewOpen.Provider> : null}
    </div>
  );
}
import Shown from "@/registry/dahomey/watermelon/dropdown-menu-10";

export default function Demo() {
  return <PreviewStage><Shown /></PreviewStage>;
}
