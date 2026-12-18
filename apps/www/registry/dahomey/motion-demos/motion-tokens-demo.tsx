"use client";

import { motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { DURATION, EASE } from "@/components/dahomey/motion/motion-tokens";

const CURVES = Object.entries(EASE) as [keyof typeof EASE, (typeof EASE)[keyof typeof EASE]][];

export default function MotionTokensDemo() {
  const reduced = useReducedMotion() ?? false;
  const [end, setEnd] = React.useState(false);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setEnd((e) => !e), 1800);
    const first = window.setTimeout(() => setEnd(true), 300);
    return () => (window.clearInterval(timer), window.clearTimeout(first));
  }, [reduced]);

  return (
    <ul className="grid w-full max-w-[420px] gap-3" aria-label="Courbes">
      {CURVES.map(([name, curve]) => (
        <li key={name} className="grid grid-cols-[64px_1fr] items-center gap-3">
          <span className="font-mono text-[11px] text-muted-foreground">{name}</span>
          <span className="relative h-7 rounded-full bg-muted">
            <motion.span
              aria-hidden="true"
              className="absolute top-1 left-1 size-5 rounded-full bg-primary"
              animate={{ left: end ? "calc(100% - 24px)" : "4px" }}
              transition={{ duration: DURATION.reveal, ease: curve }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
