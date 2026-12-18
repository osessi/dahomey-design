/**
 * Link in bio template, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export type LinkHubProfile = {
  name: string;
  initials: string;
  handle: string;
  bio: string;
  email?: string;
};

export type LinkHubLink = {
  id: string;
  group: string;
  title: string;
  detail: string;
  href: string;
  icon?: "website" | "code" | "social" | "writing" | "profile" | "email";
  highlighted?: boolean;
  external?: boolean;
};

export const LINK_HUB_PROFILE = {
  name: "Aïcha Bello",
  initials: "AB",
  handle: "@aichabello",
  bio: "Designer and developer sharing small tools, notes, and experiments.",
  email: "hello@example.com",
} satisfies LinkHubProfile;

export const LINK_HUB_LINKS = [
  {
    id: "portfolio",
    group: "Work",
    title: "Portfolio",
    detail: "example.com",
    href: "https://example.com",
    icon: "website",
    highlighted: true,
    external: true,
  },
  {
    id: "code",
    group: "Work",
    title: "Code",
    detail: "code.example",
    href: "https://code.example",
    icon: "code",
    external: true,
  },
  {
    id: "x",
    group: "Connect",
    title: "Social",
    detail: "social.example",
    href: "https://social.example",
    icon: "social",
    external: true,
  },
  {
    id: "newsletter",
    group: "Writing",
    title: "Newsletter",
    detail: "letters.example",
    href: "https://letters.example",
    icon: "writing",
    external: true,
  },
  {
    id: "profile",
    group: "Connect",
    title: "Profile",
    detail: "profile.example",
    href: "https://profile.example",
    icon: "profile",
    external: true,
  },
  {
    id: "email",
    group: "Connect",
    title: "Email",
    detail: "hello@example.com",
    href: "mailto:hello@example.com",
    icon: "email",
  },
] as const satisfies readonly LinkHubLink[];
