"use client";

/**
 * Avara UI, blocks/select-theme.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

export interface SelectThemeConfig {
  ring: string;
  text: string;
  bg: string;
  bgSoft: string;
  pill: string;
  hoverText: string;
  glow: string;
}

const colorThemes: Record<string, SelectThemeConfig> = {
  primary: {
    ring: "ring-primary/30 border-primary/30",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    bg: "bg-primary text-primary-foreground",
    bgSoft: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] dark:bg-primary/20",
    pill: "bg-primary/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    glow: "border-primary/30",
  },
  indigo: {
    ring: "ring-brand-2/30 border-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white",
    bgSoft: "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    pill: "bg-brand-2/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    glow: "border-brand-2",
  },
  rose: {
    ring: "ring-destructive/30 border-destructive",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    bg: "bg-destructive text-white",
    bgSoft: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    pill: "bg-destructive/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    glow: "border-destructive",
  },
  emerald: {
    ring: "ring-brand-3/30 border-brand-3",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    bg: "bg-brand-3 text-white",
    bgSoft: "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    pill: "bg-brand-3/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    glow: "border-brand-3",
  },
  lavender: {
    ring: "ring-brand-2/30 border-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white",
    bgSoft: "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    pill: "bg-brand-2/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    glow: "border-brand-2",
  },
  blue: {
    ring: "ring-primary/30 border-primary",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    bg: "bg-primary text-white",
    bgSoft: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    pill: "bg-primary/10",
    hoverText: "hover:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    glow: "border-primary",
  },
  zinc: {
    ring: "ring-zinc-500/30 border-zinc-500 dark:ring-white/20 dark:border-white",
    text: "text-zinc-900 dark:text-zinc-100",
    bg: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900",
    bgSoft: "bg-zinc-500/15 text-zinc-900 dark:bg-zinc-500/25 dark:text-zinc-100",
    pill: "bg-zinc-500/10",
    hoverText: "hover:text-zinc-900 dark:hover:text-zinc-100",
    glow: " border-zinc-900 dark:border-white",
  },
};

const PRESET_HEX: Record<string, string> = {
  indigo: "var(--primary)",
  rose: "var(--destructive)",
  emerald: "var(--brand-3)",
  lavender: "var(--brand-2)",
  blue: "var(--primary)",
  zinc: "#71717a",
};

const hexToRgb = (hex: string) => {
  let cleanHex = hex.replace(/^#/, "");
  if (cleanHex.length === 3)
    cleanHex = cleanHex
      .split("")
      .map((x) => x + x)
      .join("");
  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(cleanHex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : "99, 102, 241";
};

export const getThemeStyles = (color: string) => {
  if (color && (color.startsWith("#") || color.startsWith("rgb"))) {
    const rgb = hexToRgb(color);
    return {
      theme: {
        ring: "ring-[var(--theme-color)]/30 border-[var(--theme-color)]",
        text: "text-[var(--theme-color)]",
        bg: "bg-[var(--theme-color)] text-white",
        bgSoft:
          "bg-[rgba(var(--theme-color-rgb),0.15)] text-[var(--theme-color)]",
        pill: "bg-[rgba(var(--theme-color-rgb),0.1)]",
    hoverText: "hover:text-[var(--theme-color)]",
        glow: "border-[var(--theme-color)]",
      },
      style: {
        "--theme-color": color,
        "--theme-color-rgb": rgb,
      } as React.CSSProperties,
    };
  }

  const presetHex = PRESET_HEX[color];
  const styleObj: React.CSSProperties = presetHex
    ? ({
        "--theme-color": presetHex,
        "--theme-color-rgb": hexToRgb(presetHex),
      } as React.CSSProperties)
    : {};

  return { theme: colorThemes[color] || colorThemes.primary, style: styleObj };
};
