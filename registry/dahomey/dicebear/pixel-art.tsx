"use client";

/**
 * Pixel Art avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Pixel Art by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/pixel-art";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const pixelArtColors = {
  background: [
    "color-mix(in oklab, var(--primary) 34%, white)",
    "color-mix(in oklab, var(--brand-2) 34%, white)",
    "color-mix(in oklab, var(--brand-3) 34%, white)",
  ],
  clothing: [
    "var(--primary)",
    "var(--brand-2)",
    "var(--brand-3)",
  ],
};

export type PixelArtAvatarProps = Omit<DicebearAvatarProps, "definition">;

/** Pixel Art: Portraits en 16 × 16 pixels, coiffures, lunettes et chapeaux ; les vêtements prennent les couleurs du thème. */
export function PixelArtAvatar({ colors, options, shape = "rounded", ...props }: PixelArtAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? pixelArtColors} options={options} shape={shape} {...props} />;
}
