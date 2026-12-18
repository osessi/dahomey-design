/*
 * Success: the Dahomey rosette lands with a turn, its check draws itself in, and a few flat
 * pieces of confetti in the theme's three colours burst around it and fall. Hand-made on the
 * Web Animations API (no canvas library); `playKey` replays it. The success is always said in
 * words in a status region; the confetti is decorative and hidden from assistive technology.
 * Under reduced motion the rosette is simply there.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ROSETTE_PATH } from "@/components/dahomey/app/app-ui";

export type SuccessBurstProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  /** Said in a status region: the success is always written. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Follow-up actions (continue, go back). */
  action?: React.ReactNode;
  /** The pieces around the rosette. */
  confetti?: boolean;
  /** Change it to replay the animation. */
  playKey?: string | number;
  /** The rosette's size in px. */
  size?: number;
};

const COLORS = ["var(--primary)", "var(--brand-2)", "var(--brand-3)", "var(--foreground)"];
const PIECES = 20;

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function SuccessBurst({ title, description, action, confetti = true, playKey, size = 72, className, ...props }: SuccessBurstProps) {
  const markRef = React.useRef<SVGSVGElement>(null);
  const checkRef = React.useRef<SVGPathElement>(null);
  const piecesRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    if (reducedMotion()) return;
    const runs: Animation[] = [];
    const mark = markRef.current;
    if (mark?.animate)
      runs.push(
        mark.animate(
          [
            { transform: "scale(0.35) rotate(-60deg)", opacity: 0 },
            { transform: "scale(1.08) rotate(6deg)", opacity: 1, offset: 0.65 },
            { transform: "scale(1) rotate(0deg)", opacity: 1 },
          ],
          { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        ),
      );
    const check = checkRef.current;
    if (check?.animate)
      runs.push(check.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, delay: 300, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "both" }));
    const pieces = piecesRef.current?.children ?? [];
    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i] as HTMLElement;
      if (!piece.animate) continue;
      const angle = (i / pieces.length) * Math.PI * 2 + (i % 3) * 0.21;
      const distance = size * (0.8 + ((i * 37) % 10) / 18);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      runs.push(
        piece.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.3)", opacity: 0 },
            { transform: `translate(calc(-50% + ${x * 0.72}px), calc(-50% + ${y * 0.72}px)) rotate(${i * 40}deg) scale(1)`, opacity: 1, offset: 0.42 },
            { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + 22}px)) rotate(${i * 85}deg) scale(0.85)`, opacity: 0 },
          ],
          { duration: 1150, delay: 280 + (i % 4) * 30, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
        ),
      );
    }
    return () => runs.forEach((r) => r.cancel());
  }, [playKey, size]);

  return (
    <div data-slot="success-burst" className={cn("flex flex-col items-center gap-4 text-center", className)} {...props}>
      <span className="relative grid place-items-center" style={{ width: size, height: size }}>
        {confetti && (
          <span ref={piecesRef} aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
            {Array.from({ length: PIECES }, (_, i) => (
              <span
                key={i}
                className="absolute top-1/2 left-1/2 opacity-0"
                style={{ width: i % 3 === 0 ? 6 : 4, height: i % 3 === 0 ? 6 : 10, borderRadius: i % 2 === 0 ? 999 : 1.5, background: COLORS[i % COLORS.length] }}
              />
            ))}
          </span>
        )}
        <svg ref={markRef} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="relative overflow-visible">
          <path d={ROSETTE_PATH} fill="var(--primary)" />
          <path ref={checkRef} d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} strokeDasharray={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div role="status" className="grid gap-1">
        <p className="text-[17px] font-semibold tracking-[-0.01em] text-balance">{title}</p>
        {description && <p className="max-w-[44ch] text-[13.5px] leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
