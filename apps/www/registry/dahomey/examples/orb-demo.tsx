"use client";

import * as React from "react";
import { ORB_STATES } from "@/registry/dahomey/ui/orb/look";
import { Orb, type OrbState } from "@/registry/dahomey/ui/orb/orb";

const LABELS: Record<OrbState, string> = {
  sleeping: "en veille",
  listening: "à l'écoute",
  thinking: "en réflexion",
  consulting: "en consultation",
  acting: "en action",
  confirming: "en confirmation",
  speaking: "en train de parler",
};

export default function OrbDemo() {
  const [state, setState] = React.useState<OrbState>("listening");

  return (
    <div className="grid justify-items-center gap-6">
      <Orb state={state} size={180} label={`Ifa, ${LABELS[state]}`} />
      <div className="flex flex-wrap justify-center gap-1.5">
        {ORB_STATES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setState(s)}
            aria-pressed={s === state}
            className="h-7 rounded-sm px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-[var(--surface-3,var(--accent))] aria-pressed:text-foreground"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
