"use client";

/**
 * Strip Delete demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { StripDelete } from "@/registry/dahomey/glint/strip-delete";

export default function Demo(p: Record<string, unknown>) {
  const [n, setN] = useState(0);
  return (
    <div className="flex flex-col items-center pt-6">
      {/* When the undo window closes, feed in a fresh document. */}
      <StripDelete key={n} {...p} title={n ? `draft-v${n + 1}.pdf` : (p.title as string | undefined)} onExpire={() => setTimeout(() => setN((x) => x + 1), 600)} />
    </div>
  );
}
