"use client";

/**
 * DiceBear avatar for Dahomey Design: draws a style definition with @dicebear/core (https://www.dicebear.com),
 * MIT licence, Copyright (c) 2024 Florian Körner.
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { Avatar, Style, type StyleDefinition } from "@dicebear/core";
import { useId, useMemo, type CSSProperties } from "react";

/**
 * One avatar of a DiceBear style, from a seed: the same seed always draws the same face.
 * The SVG is rendered by @dicebear/core (MIT) from a style definition shipped next to
 * this file. Colours listed in `colors` are picked by DiceBear per seed, and can be any
 * CSS colour, theme variables included (`var(--primary)`): they follow the theme live.
 */
export type DicebearAvatarProps = {
  definition: StyleDefinition;
  /** Whose avatar it is: a name, an e-mail, an id. */
  seed: string;
  /** Width and height, in px. */
  size?: number;
  shape?: "circle" | "rounded" | "square";
  /** Colours DiceBear picks from, per colour of the style (`background`, `clothing`…), as CSS colours. */
  colors?: Record<string, readonly string[]>;
  /** Other DiceBear options of the style (variants, probabilities…). Invalid ones are ignored. */
  options?: Record<string, unknown>;
  /** Accessible name. Leave empty for a decorative avatar next to the person's name. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const MAX_SEED = 256;
// A CSS colour that can sit in a style attribute: no quote, angle bracket, semicolon or url().
const SAFE_COLOR = /^(?!.*url\()[\w#%(),.\s-]{1,160}$/i;
export const isSafeCssColor = (value: unknown): value is string => typeof value === "string" && SAFE_COLOR.test(value);

const styles = new WeakMap<StyleDefinition, Style<StyleDefinition>>();
function styleOf(definition: StyleDefinition) {
  let style = styles.get(definition);
  if (!style) {
    style = new Style(definition);
    styles.set(definition, style);
  }
  return style;
}

/** Placeholder colours DiceBear draws with, swapped for the real (CSS) colours afterwards. */
const sentinel = (i: number) => `#0d0a${i.toString(16).padStart(2, "0")}`;

/** The SVG markup of an avatar, with ids unique to `uid` and the theme colours in place. */
export function renderDicebear({ definition, seed, colors, options }: Pick<DicebearAvatarProps, "definition" | "seed" | "colors" | "options">, uid: string): string {
  const swaps = new Map<string, string>();
  const colorOptions: Record<string, string[]> = {};
  for (const [name, values] of Object.entries(colors ?? {})) {
    if (!/^[a-zA-Z]+$/.test(name) || !Array.isArray(values)) continue;
    const safe = values.filter(isSafeCssColor);
    if (!safe.length) continue;
    colorOptions[`${name}Color`] = safe.map((value) => {
      const hex = sentinel(swaps.size);
      swaps.set(hex, value);
      return hex;
    });
  }
  const base = { seed: typeof seed === "string" ? seed.slice(0, MAX_SEED) : "", ...colorOptions };
  let svg: string;
  try {
    svg = new Avatar(styleOf(definition), { ...(options ?? {}), ...base }).toString();
  } catch {
    // Options the style does not know: drawn without them rather than failing.
    svg = new Avatar(styleOf(definition), base).toString();
  }
  // Ids unique to this avatar: two avatars of one seed on a page must not share clip paths.
  const prefix = uid.replace(/[^\w-]/g, "");
  svg = svg.replace(/\bid="([\w-]+)"/g, `id="${prefix}-$1"`).replace(/(url\(#|href="#)([\w-]+)/g, `$1${prefix}-$2`);
  // Theme colours: a style attribute takes CSS variables and color-mix(), an SVG attribute may not.
  for (const [hex, value] of swaps) svg = svg.replaceAll(`fill="${hex}"`, `style="fill:${value}"`).replaceAll(`stroke="${hex}"`, `style="stroke:${value}"`);
  return svg.replace("<svg ", '<svg width="100%" height="100%" ');
}

const RADIUS = { circle: "9999px", rounded: "22%", square: "0" } as const;

export function DicebearAvatar({ definition, seed, size = 64, shape = "circle", colors, options, label, className, style }: DicebearAvatarProps) {
  const uid = useId();
  const box = typeof size === "number" && Number.isFinite(size) && size > 0 && size <= 4096 ? size : 64;
  // Colours and options are compared by value: inline objects do not redraw the avatar on every render.
  const colorsKey = JSON.stringify(colors ?? null);
  const optionsKey = JSON.stringify(options ?? null);
  const svg = useMemo(
    () => renderDicebear({ definition, seed, colors: JSON.parse(colorsKey), options: JSON.parse(optionsKey) }, uid),
    [definition, seed, colorsKey, optionsKey, uid],
  );
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ display: "inline-block", flexShrink: 0, overflow: "hidden", lineHeight: 0, width: box, height: box, borderRadius: RADIUS[shape] ?? RADIUS.circle, ...style }}
      // The markup is DiceBear's, from a seed it only hashes; colours are checked above.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
