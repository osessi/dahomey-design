"use client";

/**
 * Notion Avatar: the parts stacked as the app does, with its white outline.
 * Notion Avatar Maker by Mayandev (Phillip Zou), illustrations by Felix Wong (Noto avatar pack), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/). The app's own code (MIT) is not reused.
 * Source: https://github.com/Mayandev/notion-avatar at 7c31240.
 * Adapted for Dahomey Design: paths. See THIRD_PARTY.md.
 */

import { useId, useMemo, type CSSProperties } from "react";
import { ACCESSORIES } from "./parts/accessories";
import { BEARD } from "./parts/beard";
import { DETAILS } from "./parts/details";
import { EYEBROWS } from "./parts/eyebrows";
import { EYES } from "./parts/eyes";
import { FACE } from "./parts/face";
import { FESTIVAL } from "./parts/festival";
import { GLASSES } from "./parts/glasses";
import { HAIR } from "./parts/hair";
import { MOUTH } from "./parts/mouth";
import { NOSE } from "./parts/nose";

/**
 * A Notion-style avatar, composed from the original parts of Notion Avatar Maker: each part
 * is drawn on the same 1080 × 1080 canvas and the parts are stacked in the app's order, with
 * its white sticker outline. A seed always gives the same avatar; `config` picks every part.
 */

/** The parts, in the order they are stacked. Index 0 is « none » for the optional ones. */
export const NOTION_AVATAR_PARTS = {
  face: FACE,
  nose: NOSE,
  mouth: MOUTH,
  eyes: EYES,
  eyebrows: EYEBROWS,
  glasses: GLASSES,
  hair: HAIR,
  accessories: ACCESSORIES,
  details: DETAILS,
  beard: BEARD,
  festival: FESTIVAL,
} as const;

export type NotionAvatarPart = keyof typeof NOTION_AVATAR_PARTS;
export type NotionAvatarConfig = Record<NotionAvatarPart, number>;

/** Parts a seed leaves out, as the original app does « for harmony ». */
const SPARSE: NotionAvatarPart[] = ["accessories", "details", "beard", "festival"];

/** A small deterministic generator from a string (FNV-1a, then mulberry32). */
function random(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The parts a seed picks: always the same for the same seed. */
export function notionAvatarConfig(seed: string): NotionAvatarConfig {
  const next = random(String(seed ?? "").slice(0, 256));
  const out = {} as NotionAvatarConfig;
  for (const part of Object.keys(NOTION_AVATAR_PARTS) as NotionAvatarPart[]) {
    out[part] = SPARSE.includes(part) ? 0 : Math.floor(next() * NOTION_AVATAR_PARTS[part].length);
  }
  return out;
}

const clamp = (part: NotionAvatarPart, i: unknown) => {
  const n = NOTION_AVATAR_PARTS[part].length;
  return typeof i === "number" && Number.isInteger(i) && i >= 0 && i < n ? i : 0;
};

/** The inner markup of an avatar (its parts stacked), with the outline filter named `filterId`. */
export function notionAvatarMarkup(config: Partial<NotionAvatarConfig>, { flip = false, filterId = "notion-avatar-outline" } = {}): string {
  const id = filterId.replace(/[^\w-]/g, "");
  const mirror = flip ? ' transform="scale(-1,1) translate(-1080, 0)"' : "";
  const groups = (Object.keys(NOTION_AVATAR_PARTS) as NotionAvatarPart[])
    .map((part) => {
      const inner = NOTION_AVATAR_PARTS[part][clamp(part, config[part])];
      // Each part was cleaned as a file of its own: it is drawn with a file's defaults (black fill).
      return inner ? `<g fill="#000"${mirror}>${inner}</g>` : "";
    })
    .join("");
  return (
    `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" color-interpolation-filters="linearRGB">` +
    '<feMorphology operator="dilate" radius="20 20" in="SourceAlpha" result="morphology"/><feFlood flood-color="#ffffff" flood-opacity="1" result="flood"/>' +
    '<feComposite in="flood" in2="morphology" operator="in" result="composite"/><feMerge result="merge"><feMergeNode in="composite"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    `<g filter="url(#${id})">${groups}</g>`
  );
}

/** A standalone SVG file of an avatar (transparent, or on `background`). */
export function notionAvatarSvg(config: Partial<NotionAvatarConfig>, { flip = false, background }: { flip?: boolean; background?: string } = {}): string {
  const ground = background && isSafeColor(background) ? `<rect width="1080" height="1080" fill="${background}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" fill="none">${ground}${notionAvatarMarkup(config, { flip })}</svg>`;
}

// A CSS colour that can sit in a style attribute: no quote, angle bracket, semicolon or url().
const SAFE_COLOR = /^(?!.*url\()[\w#%(),.\s-]{1,160}$/i;
const isSafeColor = (value: unknown): value is string => typeof value === "string" && SAFE_COLOR.test(value);

/** The default ground: a light tint of the theme's primary colour, where the black ink reads in both modes. */
export const NOTION_AVATAR_GROUND = "color-mix(in oklab, var(--primary) 34%, white)";

export type NotionAvatarProps = {
  /** Whose avatar it is: a name, an e-mail, an id. Ignored for the parts `config` sets. */
  seed?: string;
  /** The index of each part (see NOTION_AVATAR_PARTS); missing parts come from the seed. */
  config?: Partial<NotionAvatarConfig>;
  /** Width and height, in px. */
  size?: number;
  /** Faces the other way. */
  flip?: boolean;
  /** The ground behind the avatar, as a CSS colour, or "none". */
  background?: string;
  shape?: "circle" | "rounded" | "square";
  /** Accessible name. Leave empty for a decorative avatar next to the person's name. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const RADIUS = { circle: "9999px", rounded: "22%", square: "0" } as const;

export function NotionAvatar({ seed = "", config, size = 64, flip = false, background = NOTION_AVATAR_GROUND, shape = "circle", label, className, style }: NotionAvatarProps) {
  const uid = useId();
  const box = typeof size === "number" && Number.isFinite(size) && size > 0 && size <= 4096 ? size : 64;
  const key = JSON.stringify(config ?? null);
  const markup = useMemo(() => {
    const parts = { ...notionAvatarConfig(seed), ...(JSON.parse(key) as Partial<NotionAvatarConfig> | null) };
    return notionAvatarMarkup(parts, { flip, filterId: `na${uid}` });
  }, [seed, key, flip, uid]);
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{
        display: "inline-block",
        flexShrink: 0,
        overflow: "hidden",
        lineHeight: 0,
        width: box,
        height: box,
        borderRadius: RADIUS[shape] ?? RADIUS.circle,
        background: background !== "none" && isSafeColor(background) ? background : undefined,
        ...style,
      }}
    >
      {/* The parts are the app's own files, cleaned and checked at import; nothing here comes from the user. */}
      <svg viewBox="0 0 1080 1080" width="100%" height="100%" fill="none" dangerouslySetInnerHTML={{ __html: markup }} />
    </span>
  );
}
