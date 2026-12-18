import type * as React from "react";
import { cn } from "@/lib/utils";
import { type FaSign as FaSignMarks, signFromIndex, signFromName, signFromPattern } from "@/lib/fa";

/*
 * Geometry, in viewBox units. A mark is two bars side by side (double, II);
 * a single mark (I) slides both bars onto the centre, so a sign can morph
 * from one to another with a plain transform transition.
 */
const BAR_W = 3;
const BAR_H = 2;
const MARK_W = 9;
const COL_GAP = 5;
const ROW_GAP = 2;
export const FA_SIGN_WIDTH = MARK_W * 2 + COL_GAP; // 23
export const FA_SIGN_HEIGHT = BAR_H * 4 + ROW_GAP * 3; // 14
const FOLD = (MARK_W - BAR_W) / 2;

const SIZES = { xs: 14, sm: 20, md: 32, lg: 48, xl: 72 } as const;
export type FaSignSize = keyof typeof SIZES | number;

/** Width in pixels of a sign drawn at `size`. */
export function faSignWidth(size: FaSignSize): number {
  return typeof size === "number" ? size : SIZES[size];
}

/**
 * Styles shared by every Fa component. Rendered through React 19 style
 * hoisting, so they are inserted once per document, whatever the number of
 * signs. Animations are switched off under prefers-reduced-motion.
 */
export const FA_CSS = [
  ".dh-fa-bar{transition:transform .5s cubic-bezier(.22,1,.36,1)}",
  ".dh-fa-run .dh-fa-mark{animation:dh-fa-pulse 1.4s cubic-bezier(.4,0,.2,1) infinite;animation-delay:calc(var(--dh-fa-k)*110ms)}",
  "@keyframes dh-fa-pulse{0%,100%{opacity:.22}40%{opacity:1}}",
  "@media (prefers-reduced-motion: reduce){.dh-fa-bar{transition:none}.dh-fa-run .dh-fa-mark{animation:none}}",
].join("");

export function FaStyles() {
  return (
    <style href="dahomey-fa" precedence="default">
      {FA_CSS}
    </style>
  );
}

export type FaSignProps = Omit<React.ComponentProps<"svg">, "color"> & {
  /** The sign: eight marks (1 = single, 2 = double) or its index, 0-255. */
  sign?: FaSignMarks | number;
  /**
   * The sign as a pattern: eight marks, left column top to bottom then right
   * column, as 1/2 or I/II, e.g. "2222 1111" or "II II II II | I I I I".
   */
  pattern?: string;
  /** The sign by its Fon name, right column first: "Gbe-Medji", "Gbe-Yeku", "Fu-Tché". */
  name?: string;

  /** Width in pixels, or a preset. Height follows the sign's proportions. */
  size?: FaSignSize;
  /** Any CSS colour. Defaults to `currentColor`, so the sign follows the text colour. */
  color?: string;
  /** Accessible name. Without it the sign is decorative and hidden from assistive tech. */
  label?: string;
};

/**
 * The marks of a sign given by `sign`, `pattern` or `name`. When several are
 * given, the first in that order wins. Throws (during render, for FaSign) on
 * an invalid index, pattern or name: validate user input with signFromName
 * or signFromPattern first.
 */
export function resolveFaSign({ sign, pattern, name }: Pick<FaSignProps, "sign" | "pattern" | "name">): FaSignMarks {
  if (sign !== undefined) return typeof sign === "number" ? signFromIndex(sign) : sign;
  if (pattern !== undefined) return signFromPattern(pattern);
  if (name !== undefined) return signFromName(name);
  throw new TypeError("FaSign needs a sign, a pattern or a name");
}

/** A Fa sign: two columns of four marks, each single (I) or double (II). */
export function FaSign({ sign, pattern, name, size = "md", color, label, className, style, ...props }: FaSignProps) {
  const marks = resolveFaSign({ sign, pattern, name });
  const width = faSignWidth(size);
  const height = Math.round(((width * FA_SIGN_HEIGHT) / FA_SIGN_WIDTH) * 100) / 100;

  return (
    <>
      <FaStyles />
      <svg
        viewBox={`0 0 ${FA_SIGN_WIDTH} ${FA_SIGN_HEIGHT}`}
        width={width}
        height={height}
        fill="currentColor"
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
        className={cn("inline-block shrink-0 overflow-visible", className)}
        style={color ? { color, ...style } : style}
        {...props}
      >
        {marks.map((mark, i) => {
          const x = i < 4 ? 0 : MARK_W + COL_GAP;
          const y = (i % 4) * (BAR_H + ROW_GAP);
          const fold = mark === 1 ? FOLD : 0;
          return (
            <g key={i} className="dh-fa-mark" data-mark={mark} style={{ "--dh-fa-k": i } as React.CSSProperties}>
              <rect
                className="dh-fa-bar"
                x={x}
                y={y}
                width={BAR_W}
                height={BAR_H}
                rx={0.5}
                style={{ transform: `translateX(${fold}px)` }}
              />
              <rect
                className="dh-fa-bar"
                x={x + MARK_W - BAR_W}
                y={y}
                width={BAR_W}
                height={BAR_H}
                rx={0.5}
                style={{ transform: `translateX(${-fold}px)` }}
              />
            </g>
          );
        })}
      </svg>
    </>
  );
}

/**
 * The sign as a standalone SVG string (no transforms, no CSS), for copying or
 * downloading. `title` names it for assistive tech; `scale` sets the pixel
 * size (1 = the 23 × 14 viewBox); `background` paints an opaque backdrop.
 */
export function faSignToSvg(
  marks: FaSignMarks,
  { color = "currentColor", title, scale = 4, padding = 0, background }: { color?: string; title?: string; scale?: number; padding?: number; background?: string } = {},
): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const w = FA_SIGN_WIDTH + padding * 2;
  const h = FA_SIGN_HEIGHT + padding * 2;
  const rects = marks.flatMap((mark, i) => {
    const x = padding + (i < 4 ? 0 : MARK_W + COL_GAP);
    const y = padding + (i % 4) * (BAR_H + ROW_GAP);
    const xs = mark === 1 ? [x + FOLD] : [x, x + MARK_W - BAR_W];
    return xs.map((bx) => `<rect x="${bx}" y="${y}" width="${BAR_W}" height="${BAR_H}" rx="0.5"/>`);
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" fill="${esc(color)}"${title ? ` role="img" aria-label="${esc(title)}"` : ""}>`,
    ...(title ? [`<title>${esc(title)}</title>`] : []),
    ...(background ? [`<rect width="${w}" height="${h}" fill="${esc(background)}"/>`] : []),
    ...rects,
    "</svg>",
  ].join("");
}
