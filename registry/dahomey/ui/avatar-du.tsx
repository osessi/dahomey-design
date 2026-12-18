import type * as React from "react";
import { cn } from "@/lib/utils";
import { faHash, signFromString } from "@/lib/fa";
import { FaSign } from "@/components/dahomey/fa-sign";

const SIZES = {
  sm: { box: 32, sign: 18, font: 12 },
  md: { box: 40, sign: 22, font: 14 },
  lg: { box: 56, sign: 30, font: 18 },
  xl: { box: 80, sign: 44, font: 26 },
} as const;

const TONES = ["primary", "brand-2", "brand-3"] as const;
export type AvatarTone = (typeof TONES)[number];

/** Theme colour of the avatar for `seed`: primary, brand-2 or brand-3. */
export function avatarTone(seed: string): AvatarTone {
  // Bits 8+ of the hash: independent from the sign, which uses the low byte.
  return TONES[(faHash(seed) >>> 8) % 3];
}

/** Up to two initials: first letters of the first and last words. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = [...words[0]][0];
  const last = words.length > 1 ? [...words[words.length - 1]][0] : "";
  return (first + last).toUpperCase();
}

export type AvatarDuProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Any string: a name, an email, a user id. The same seed always gives the same avatar. */
  seed: string;
  size?: keyof typeof SIZES;
  /** Accessible name. Defaults to `seed`; pass `""` for a decorative avatar. */
  alt?: string;
  /** Show initials instead of the sign: `true` derives them from `seed`. */
  initials?: boolean | string;
};

/**
 * Avatar Dù: a Fa sign derived from a seed, on a tint of one of the theme's
 * three brand colours. Deterministic, so it needs no stored image.
 */
export function AvatarDu({ seed, size = "md", alt, initials, className, style, ...props }: AvatarDuProps) {
  const s = SIZES[size];
  // Fallbacks keep the avatar coloured in themes without Dahomey's extra tokens.
  const tone = `var(--${avatarTone(seed)}, var(--primary))`;
  const label = alt ?? seed;
  const text = initials === true ? initialsOf(seed) : initials || null;

  return (
    <span
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("inline-grid shrink-0 select-none place-items-center overflow-hidden font-semibold", className)}
      style={{
        width: s.box,
        height: s.box,
        borderRadius: 8,
        color: tone,
        backgroundColor: `color-mix(in oklab, ${tone} 16%, var(--surface-2,var(--muted)))`,
        fontSize: s.font,
        letterSpacing: "-0.01em",
        ...style,
      }}
      {...props}
    >
      {text ? <span aria-hidden="true">{text}</span> : <FaSign sign={signFromString(seed)} size={s.sign} />}
    </span>
  );
}
