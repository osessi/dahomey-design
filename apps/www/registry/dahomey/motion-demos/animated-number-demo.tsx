"use client";

import * as React from "react";
import { AnimatedNumber } from "@/components/dahomey/motion/animated-number";

export default function AnimatedNumberDemo() {
  const [value, setValue] = React.useState(64);
  return (
    <div className="grid w-full max-w-[320px] gap-4">
      <div className="flex items-baseline justify-between">
        <label htmlFor="animated-number-range" className="text-sm text-muted-foreground">
          Opacité du calque
        </label>
        <AnimatedNumber value={value} suffix=" %" className="text-[40px] leading-none font-semibold tracking-[-0.04em]" />
      </div>
      <input
        id="animated-number-range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{ background: `linear-gradient(to right, var(--primary) ${value}%, var(--muted) ${value}%)` }}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
      />
      <div className="flex gap-1.5">
        {[0, 25, 50, 100].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setValue(v)}
            className="h-7 flex-1 rounded-md bg-muted font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {v} %
          </button>
        ))}
      </div>
    </div>
  );
}
