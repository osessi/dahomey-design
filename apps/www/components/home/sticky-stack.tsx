"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ---------- Sticky stack: each card pins a little lower, the next one slides over it ---------- */

const STACK_TOP = 104;
const STACK_STEP = 18;
const STACK_SCALE = 0.045;
const STACK_DIM = 0.14;

/**
 * The journey pile. On wide screens every card is sticky, a step lower than the one before, so
 * the next card in the DOM comes up over it while the cards beneath shrink and dim. Narrow
 * screens get a plain list; reduced motion keeps the pile without the shrinking.
 */
export function StickyStack({ children, className }: { children: ReactNode[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-stack-card]"));
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      const vh = window.innerHeight;
      cards.forEach((card, i) => {
        let depth = 0;
        if (wide.matches && !reduced.matches) {
          for (let j = i + 1; j < cards.length; j++) {
            const pin = STACK_TOP + j * STACK_STEP;
            // 0 while the next card is a screen away, 1 once it is pinned on top.
            depth += Math.min(1, Math.max(0, (vh - tops[j]) / (vh - pin)));
          }
        }
        const inner = card.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.transform = depth ? `scale(${1 - STACK_SCALE * depth})` : "";
          inner.style.setProperty("--stack-dim", String(Math.min(0.5, STACK_DIM * depth)));
        }
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div ref={ref} className={cn("dd-stack", className)}>
      {children.map((child, i) => (
        <div key={i} data-stack-card="" className="dd-stack-card" style={{ "--i": i, "--n": children.length } as CSSProperties}>
          <div className="dd-stack-inner">{child}</div>
        </div>
      ))}
    </div>
  );
}
