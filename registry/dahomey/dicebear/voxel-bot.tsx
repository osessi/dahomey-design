"use client";

/**
 * Voxel Bot avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Voxel Bot by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/voxel-bot";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const voxelBotColors = {
  background: [
    "color-mix(in oklab, var(--primary) 34%, white)",
    "color-mix(in oklab, var(--brand-2) 34%, white)",
    "color-mix(in oklab, var(--brand-3) 34%, white)",
  ],
};

export type VoxelBotAvatarProps = Omit<DicebearAvatarProps, "definition"> & {
  /** Blinks (and moves, for some styles) in a loop, unless the visitor prefers reduced motion. */
  animated?: boolean;
};

/** Voxel Bot: Robots en cubes, écrans et antennes variés. Avec l'option animated, ils clignent et s'étirent (sauf si le mouvement est réduit). */
export function VoxelBotAvatar({ colors, options, animated = false, ...props }: VoxelBotAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? voxelBotColors} options={animated ? { animationVariant: "medium", ...options } : options} {...props} />;
}
