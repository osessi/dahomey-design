"use client";

/**
 * Crumple Delete demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CrumpleDelete } from "@/registry/dahomey/glint/crumple-delete";

export default function Demo(p: Record<string, unknown>) {
  const [round, setRound] = useState(0);
  const [gone, setGone] = useState(false);
  return (
    <div className="grid justify-items-center gap-2">
      <CrumpleDelete key={round} {...p} onDelete={() => setGone(true)} />
      <button
        type="button"
        onClick={() => {
          setGone(false);
          setRound((r) => r + 1);
        }}
        className={`text-xs text-muted-foreground underline-offset-4 hover:underline ${gone ? "" : "invisible"}`}
      >
        Write a new note
      </button>
    </div>
  );
}
