"use client";

import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { SOURCE_PREVIEWS } from "@/lib/imported/previews";
import type { PreviewLoaders } from "@/lib/imported/types";
import { cn } from "@/lib/utils";

const tables = new Map<string, Promise<PreviewLoaders>>();
const table = (source: string) => {
  if (!tables.has(source)) tables.set(source, SOURCE_PREVIEWS[source]?.() ?? Promise.resolve({}));
  return tables.get(source)!;
};

/** Mounts its child only while it is on screen (with a margin), so a page of hundreds stays light. */
function useOnScreen<T extends Element>(margin = "240px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setOn(true); // eslint-disable-line react-hooks/set-state-in-effect -- no observer: show at once
      return;
    }
    const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * The live preview of one imported item, rendered with the source's preview props.
 * It loads when it scrolls into view and unmounts when it leaves, so animations stop off screen.
 */
export function LivePreview({
  source,
  slug,
  title,
  props,
  className,
  stageClassName,
  interactive = false,
  eager = false,
  width,
  frame,
  missingLabel = "Aperçu indisponible",
}: {
  source: string;
  slug: string;
  title: string;
  props?: Record<string, unknown>;
  className?: string;
  stageClassName?: string;
  /** Interactive items stay reachable; purely visual ones are one image for assistive tech. */
  interactive?: boolean;
  /** Render at once and stay mounted (the contact sheet). */
  eager?: boolean;
  /** The width the item is laid out at before it is scaled to fit (blocks are designed for a page). */
  width?: number;
  /** A fixed frame [width, height] the item fills (full-bleed backgrounds, page sections), then scaled to fit. */
  frame?: [number, number];
  /** Said in place of a preview the item does not have. */
  missingLabel?: string;
}) {
  const [ref, seen] = useOnScreen<HTMLDivElement>();
  const on = eager || seen;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- third-party components, their own props
  const [Preview, setPreview] = useState<ComponentType<any> | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!on || Preview || missing) return;
    let live = true;
    table(source)
      .then((t) => (t[slug] ? t[slug]() : Promise.reject(new Error("no preview"))))
      .then((C) => live && setPreview(() => C))
      .catch(() => live && setMissing(true));
    return () => {
      live = false;
    };
  }, [on, Preview, missing, source, slug]);

  // Fit the item in its stage: a card or a block taller or wider than the stage is scaled down, never cropped.
  const stage = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const outer = stage.current;
    const inner = content.current;
    if (!outer || !inner || typeof ResizeObserver === "undefined") return;
    const fit = () => {
      const pad = 24;
      // The layout box, not scrollWidth: popovers and offscreen parts must not shrink the item.
      const w = inner.offsetWidth;
      const h = inner.offsetHeight;
      if (!w || !h) return;
      setScale(Math.min(1, (outer.clientWidth - pad) / w, (outer.clientHeight - pad) / h));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(outer);
    ro.observe(inner);
    fit();
    return () => ro.disconnect();
  }, [Preview, on]);

  const fallback = <span className="px-6 text-center text-xs text-muted-foreground">{missingLabel}</span>;
  return (
    <div
      ref={ref}
      role={interactive ? "group" : "img"}
      aria-label={`Aperçu : ${title}`}
      data-testid="imported-preview"
      data-ready={Preview && on ? "" : undefined}
      className={cn("relative overflow-hidden rounded-[10px] bg-surface-2", className)}
    >
      <div ref={stage} className="absolute inset-0 flex items-center justify-center">
        <div
          ref={content}
          aria-hidden={interactive ? undefined : true}
          // Always transformed, even at scale 1: the transform makes this box the containing block of the
          // demo's fixed-position overlays (dialogs, sheets, shortcut panels), so they stay in their card.
          style={{ ...(frame ? { width: frame[0], height: frame[1] } : width ? { width } : {}), transform: `scale(${scale})` }}
          // In a frame, the demo spans the full width (full-bleed backgrounds need it) and is centred vertically.
          className={cn("relative max-w-none shrink-0 origin-center", frame ? "grid content-center overflow-hidden" : "flex items-center justify-center", !width && !frame && "w-max", stageClassName)}
        >
          {missing ? fallback : on && Preview ? <Boundary fallback={fallback}><Preview {...props} /></Boundary> : null}
        </div>
      </div>
    </div>
  );
}
