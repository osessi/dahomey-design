"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const DEVICES = { desktop: 1280, tablet: 768, mobile: 390 } as const;
export type Device = keyof typeof DEVICES;
const MIN = 320;
const MAX = 1440;

/**
 * A live preview at a chosen width: the content is laid out at `width` (so its container
 * queries respond) and scaled down to fit the column. The handle on the right resizes it,
 * with the pointer or the arrow keys. The scaled box also contains fixed-position children.
 */
export function DeviceFrame({
  width: chosen,
  onWidth,
  height,
  children,
}: {
  /** Layout width in pixels; null fits the column at 1:1. */
  width: number | null;
  onWidth: (w: number) => void;
  height: number;
  children: ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [innerH, setInnerH] = useState(height);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      setAvail(o.clientWidth - 18);
      setInnerH(i.offsetHeight);
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  // Until measured, the frame takes no width, so it never props its column open.
  const width = chosen ?? Math.max(MIN, avail);
  const scale = avail > 0 ? Math.min(1, avail / width) : 0;
  const drag = useRef<{ x: number; w: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, w: width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.w + (e.clientX - drag.current.x) / scale;
    onWidth(Math.round(Math.max(MIN, Math.min(MAX, next))));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 80 : 20;
    if (e.key === "ArrowLeft") onWidth(Math.max(MIN, width - step));
    else if (e.key === "ArrowRight") onWidth(Math.min(MAX, width + step));
    else return;
    e.preventDefault();
  };

  return (
    <div ref={outer} className="relative w-full min-w-0">
      <div className="flex">
        <div className="relative overflow-hidden rounded-lg bg-background" style={{ width: width * scale, height: innerH * scale }}>
          <div
            ref={inner}
            className="absolute top-0 left-0 origin-top-left [transform:translateZ(0)]"
            style={{ width, minHeight: height, transform: `scale(${scale})` }}
          >
            {children}
          </div>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Largeur de l'aperçu"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={width}
          aria-valuetext={`${width} pixels`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={onKey}
          className={cn(
            "group ml-1.5 flex w-3 shrink-0 cursor-ew-resize touch-none items-center justify-center rounded-md outline-none hover:bg-[var(--surface-2)] focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <span className="h-10 w-1 rounded-full bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)] transition-colors group-hover:bg-foreground/50" />
        </div>
      </div>
    </div>
  );
}
