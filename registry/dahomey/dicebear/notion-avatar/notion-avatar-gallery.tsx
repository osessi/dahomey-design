"use client";

/**
 * Every variant of one part of Notion Avatar Maker.
 * Notion Avatar Maker by Mayandev (Phillip Zou), illustrations by Felix Wong (Noto avatar pack), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/). The app's own code (MIT) is not reused.
 * Source: https://github.com/Mayandev/notion-avatar at 7c31240.
 * Adapted for Dahomey Design: paths. See THIRD_PARTY.md.
 */

import { NOTION_AVATAR_PARTS, NotionAvatar, notionAvatarConfig, type NotionAvatarPart } from "./notion-avatar";

/** Parts whose index 0 draws nothing. */
const OPTIONAL: NotionAvatarPart[] = ["glasses", "hair", "accessories", "details", "beard", "festival"];

export type NotionAvatarGalleryProps = {
  /** The part shown in every variant. */
  part: NotionAvatarPart;
  /** The avatar the other parts come from. */
  seed?: string;
  /** Under 160: four variants in a square of this size. From 160: every variant, each this size × 0.27, on 640px at most. */
  size?: number;
  className?: string;
};

/** Every variant of one part of Notion Avatar Maker, on the same avatar. */
export function NotionAvatarGallery({ part, seed = "Afi", size = 112, className }: NotionAvatarGalleryProps) {
  const base = { ...notionAvatarConfig(seed), accessories: 0, details: 0, beard: 0, festival: 0 };
  const first = OPTIONAL.includes(part) ? 1 : 0;
  const all = Array.from({ length: NOTION_AVATAR_PARTS[part].length - first }, (_, i) => i + first);
  const compact = size < 160;
  const shown = compact ? all.slice(0, 4) : all;
  const cell = compact ? size / 2 - 2 : Math.round(size * 0.27);
  return (
    <div
      className={className}
      style={{ display: "grid", gridTemplateColumns: compact ? "repeat(2, auto)" : `repeat(auto-fill, minmax(${cell}px, 1fr))`, gap: 4, width: compact ? size : 640, maxWidth: "100%", justifyItems: "center" }}
    >
      {shown.map((i) => (
        <NotionAvatar key={i} config={{ ...base, [part]: i }} size={cell} label={`${part} ${i}`} />
      ))}
    </div>
  );
}
