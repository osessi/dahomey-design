"use client";

/**
 * Voxel Art avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Voxel Art by DiceBear, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/voxel-art";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const voxelArtColors = {
  background: [
    "color-mix(in oklab, var(--primary) 34%, white)",
    "color-mix(in oklab, var(--brand-2) 34%, white)",
    "color-mix(in oklab, var(--brand-3) 34%, white)",
  ],
  shirt: [
    "var(--primary)",
    "var(--brand-2)",
    "var(--brand-3)",
  ],
};

export type VoxelArtAvatarProps = Omit<DicebearAvatarProps, "definition"> & {
  /** Blinks (and moves, for some styles) in a loop, unless the visitor prefers reduced motion. */
  animated?: boolean;
};

/** Voxel Art: Personnages en cubes, en trois quarts ; le haut prend les couleurs du thème. Avec l'option animated, ils clignent des yeux (sauf si le mouvement est réduit). */
export function VoxelArtAvatar({ colors, options, animated = false, ...props }: VoxelArtAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? voxelArtColors} options={animated ? { animationVariant: "medium", ...options } : options} {...props} />;
}
