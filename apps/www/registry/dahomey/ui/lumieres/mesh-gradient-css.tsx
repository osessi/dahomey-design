import * as React from "react";
import { cn } from "@/lib/utils";
import { MAX_COLORS, MIN_COLORS, meshLayers, meshLayout } from "@/components/dahomey/lumieres/gradient-core";

export type MeshGradientCssProps = {
  /** 2 to 8 CSS colours; var(--token) works, so it can follow the theme. */
  colors: string[];
  /** Where each colour sits, in percent; a seeded spread when missing. */
  points?: { x: number; y: number }[];
  seed?: number;
  /** How far each colour reaches, in percent of the frame. */
  spread?: number;
  /** Softens the edges of the colour pools with a blur (one GPU layer). */
  soften?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

/** The CSS `background` of a static mesh: one radial layer per colour over the first colour. */
export function meshGradientCss(colors: string[], { points, seed = 1, spread = 62 }: { points?: { x: number; y: number }[]; seed?: number; spread?: number } = {}): string {
  const list = colors.slice(0, MAX_COLORS);
  while (list.length < MIN_COLORS) list.push(list[list.length - 1] ?? "#888888");
  const spots = points?.length === list.length ? points : meshLayout(list.length, seed);
  return `${meshLayers(
    list.map((color, i) => ({ color, ...spots[i] })),
    spread,
  )}, ${list[0]}`;
}

/**
 * A still mesh gradient in pure CSS: no script, no canvas, server-rendered. The light sibling of
 * MeshGradient for cards, thumbnails and pages that must stay quiet. Decoration only.
 */
export function MeshGradientCss({ colors, points, seed = 1, spread = 62, soften = false, className, style, children }: MeshGradientCssProps) {
  const background = meshGradientCss(colors, { points, seed, spread });
  return (
    <div className={cn("relative overflow-hidden", className)} style={style}>
      <div aria-hidden className={cn("absolute inset-0", soften && "-inset-[8%] blur-2xl")} style={{ background }} />
      {children !== undefined && <div className="relative">{children}</div>}
    </div>
  );
}
