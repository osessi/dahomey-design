"use client";

/**
 * Open Peeps avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Open Peeps by Pablo Stanley, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/open-peeps";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const openPeepsColors = {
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

export type OpenPeepsAvatarProps = Omit<DicebearAvatarProps, "definition">;

/** Open Peeps: Personnages dessinés à la main, coiffures, expressions, barbes et accessoires variés ; les vêtements prennent les couleurs du thème. */
export function OpenPeepsAvatar({ colors, options, ...props }: OpenPeepsAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? openPeepsColors} options={options} {...props} />;
}
