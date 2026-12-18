"use client";

/**
 * Pop Check demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PopCheck } from "@/registry/dahomey/glint/pop-check";

const tasks = ["Write the changelog", "Bump the version", "Tag the release"];

export default function Demo(p: Record<string, unknown>) {
  const [done, setDone] = useState<string[]>([tasks[0]]);
  return (
    <div className="w-72 rounded-2xl border border-border bg-card p-5 shadow-xl">
      <p className="mb-4 text-sm font-semibold text-foreground">Release checklist</p>
      <div className="grid gap-3.5">
        {tasks.map((t) => (
          <PopCheck
            key={t}
            label={<span className={done.includes(t) ? "text-muted-foreground line-through" : undefined}>{t}</span>}
            checked={done.includes(t)}
            onChange={(c) => setDone((d) => (c ? [...d, t] : d.filter((x) => x !== t)))}
            size={22}
          />
        ))}
        <div className="mt-1 border-t border-border pt-4">
          <PopCheck key={String(p.defaultChecked)} {...p} />
        </div>
      </div>
    </div>
  );
}
