"use client";

/**
 * Notionists visage avatar, drawn by DiceBear (https://www.dicebear.com), @dicebear/core MIT, Copyright (c) 2024 Florian Körner.
 * Illustrations: Notionists by Zoish, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
 * Adapted for Dahomey Design: theme colours, paths. See THIRD_PARTY.md.
 */

import { DicebearAvatar, type DicebearAvatarProps } from "./avatar";
import definition from "./styles/notionists-neutral";

/** Colours picked per seed: the ground, then the parts that follow the theme. */
export const notionistsNeutralColors = {
  background: [
    "color-mix(in oklab, var(--primary) 34%, white)",
    "color-mix(in oklab, var(--brand-2) 34%, white)",
    "color-mix(in oklab, var(--brand-3) 34%, white)",
  ],
};

export type NotionistsNeutralAvatarProps = Omit<DicebearAvatarProps, "definition">;

/** Notionists visage: Le visage seul des Notionists : yeux, sourcils, nez et bouche au trait. */
export function NotionistsNeutralAvatar({ colors, options, ...props }: NotionistsNeutralAvatarProps) {
  return <DicebearAvatar definition={definition} colors={colors ?? notionistsNeutralColors} options={options} {...props} />;
}
