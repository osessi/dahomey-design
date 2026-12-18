"use client";

/**
 * Lorelei avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Lorelei by Lisa Wischofsky, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/lorelei";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const loreleiColors = {
  background: [
    "color-mix(in oklab, var(--primary) 34%, white)",
    "color-mix(in oklab, var(--brand-2) 34%, white)",
    "color-mix(in oklab, var(--brand-3) 34%, white)",
  ],
};

export type LoreleiAvatarProps = Omit<DicebearAvatarProps, "definition">;

/** Lorelei: Portraits au trait noir, coiffures et expressions variées. */
export function LoreleiAvatar({ colors, options, ...props }: LoreleiAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? loreleiColors} options={options} {...props} />;
}
