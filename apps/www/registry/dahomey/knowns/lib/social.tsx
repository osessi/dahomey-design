/**
 * Social links, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** @registry name="social" type="lib" title="Social links" description="socialOf(href): the platform of a link (Discord, X, GitHub, LinkedIn and more) from its URL, with a label and one-style icon. Used by Team Grid, Team List, Team Showcase and Site Footer." */
import type { ReactNode } from "react";

export type SocialKind =
  | "discord"
  | "x"
  | "github"
  | "linkedin"
  | "youtube"
  | "bluesky"
  | "threads"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "telegram"
  | "reddit"
  | "medium"
  | "email"
  | "site";

export interface Social {
  kind: SocialKind;
  /** The platform's name: "Discord", "X", "Website". */
  label: string;
  /** A monochrome mark in currentColor. Size it with a class (default size-4). */
  icon: ReactNode;
}

export const SOCIAL_LABEL: Record<SocialKind, string> = {
  discord: "Discord",
  x: "X",
  github: "GitHub",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  bluesky: "Bluesky",
  threads: "Threads",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  telegram: "Telegram",
  reddit: "Reddit",
  medium: "Medium",
  email: "Email",
  site: "Website",
};

/** Domains per platform. A host matches when it is the domain or a subdomain of it (so notdiscord.com does not). */
const DOMAINS: [Exclude<SocialKind, "email" | "site">, string[]][] = [
  ["discord", ["discord.gg", "discord.com", "discordapp.com"]],
  ["x", ["x.com", "twitter.com"]],
  ["github", ["github.com"]],
  ["linkedin", ["linkedin.com", "lnkd.in"]],
  ["youtube", ["youtube.com", "youtu.be"]],
  ["bluesky", ["bsky.app"]],
  ["threads", ["threads.net", "threads.com"]],
  ["instagram", ["instagram.com"]],
  ["facebook", ["facebook.com", "fb.com"]],
  ["tiktok", ["tiktok.com"]],
  ["telegram", ["t.me", "telegram.me"]],
  ["reddit", ["reddit.com"]],
  ["medium", ["medium.com"]],
];

/** The platform a URL belongs to. mailto: and bare addresses are Email; anything unknown is a Website. */
export function socialKindOf(href: string): SocialKind {
  const raw = href.trim();
  if (/^mailto:/i.test(raw)) return "email";
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(raw)) return "email";
  let host = "";
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase();
  } catch {
    return "site";
  }
  host = host.replace(/\.$/, "");
  for (const [kind, domains] of DOMAINS) if (domains.some((d) => host === d || host.endsWith(`.${d}`))) return kind;
  return "site";
}

/** Network marks are trademarks (not MIT): left out, every platform shows a neutral glyph. */
const PATHS: Partial<Record<SocialKind, string>> = {};

/** The two generic marks (no platform) in a line style, drawn on an 18px grid and scaled to 24. */
const GENERIC: Partial<Record<SocialKind, ReactNode>> = {
  email: (
    <>
      <rect x="2.5" y="4" width="13" height="10" rx="1.8" />
      <path d="m3 5 6 4.8L15 5" />
    </>
  ),
  site: (
    <>
      <circle cx="9" cy="9" r="6.5" />
      <path d="M2.5 9h13M9 2.5c1.8 1.8 2.6 4 2.6 6.5S10.8 13.7 9 15.5C7.2 13.7 6.4 11.5 6.4 9S7.2 4.3 9 2.5z" />
    </>
  ),
};

/** One monochrome mark per platform in currentColor: its own silhouette, filled, at the same weight. */
export function SocialIcon({ kind, className = "size-4" }: { kind: SocialKind; className?: string }) {
  const d = PATHS[kind];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...(d ? { fill: "currentColor" } : { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })}>
      {d ? <path d={d} /> : <g transform="scale(1.3333)">{GENERIC[kind] ?? GENERIC.site}</g>}
    </svg>
  );
}

/** A link as written in a team member's `links` or a footer's `socials`: only `href` is required. */
export interface SocialLinkInput {
  href: string;
  /** Force a platform. Default: detected from the URL. */
  kind?: SocialKind;
}

/** The platform of a link: the explicit `kind` when given, else detected from `href`. */
export function socialOf(href: string, kind?: SocialKind): Social {
  const k = kind ?? socialKindOf(href);
  return { kind: k, label: SOCIAL_LABEL[k], icon: <SocialIcon kind={k} /> };
}
