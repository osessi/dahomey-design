"use client";

import * as React from "react";
import { Odometer } from "@/components/dahomey/motion/odometer";

const STEPS = [128, 1_204, 48_960, 1_250_000];

export default function OdometerDemo() {
  const [index, setIndex] = React.useState(2);
  return (
    <div className="grid justify-items-center gap-5">
      <Odometer value={STEPS[index]} className="text-[clamp(40px,8vw,64px)] leading-none font-semibold tracking-[-0.04em]" />
      <div role="group" aria-label="Valeur" className="inline-flex gap-0.5 rounded-md bg-muted p-[3px]">
        {STEPS.map((value, i) => (
          <button
            key={value}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="h-6 rounded-[5px] px-2 font-mono text-[11px] text-muted-foreground tabular-nums transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-background aria-pressed:text-foreground"
          >
            {value.toLocaleString("fr-FR")}
          </button>
        ))}
      </div>
    </div>
  );
}
