"use client";

/**
 * Progress Submit demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CircleArrowRight } from "lucide-react";
import { Rosette } from "@/registry/dahomey/uibrik/kit/rosette";
import { ProgressSubmit } from "@/registry/dahomey/uibrik/progress-submit/progress-submit";

const FIELDS = ["Name", "E-mail", "Password", "Company"];

// The page's usage example, with a small form that fills the button as its fields are ticked.
export default function Preview() {
  const [done, setDone] = useState<boolean[]>([true, true, false, false]);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const progress = done.filter(Boolean).length / FIELDS.length;
  return (
    <div className="flex w-72 flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {FIELDS.map((f, i) => (
          <button
            key={f}
            type="button"
            aria-pressed={done[i]}
            onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
            className="h-8 rounded-lg bg-surface-2 px-3 text-sm text-muted-foreground transition-colors aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {f}
          </button>
        ))}
      </div>
      <ProgressSubmit
        progress={progress}
        duration={0.45}
        radius={12}
        status={status}
        icon={<CircleArrowRight fill="currentColor" />}
        doneIcon={<Rosette />}
        onClick={() => {
          if (progress < 1 || status !== "idle") return;
          setStatus("loading");
          setTimeout(() => setStatus("done"), 1200);
        }}
      >
        {status === "done" ? "Account created" : "Create account"}
      </ProgressSubmit>
    </div>
  );
}
