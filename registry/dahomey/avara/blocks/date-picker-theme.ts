"use client";

/**
 * Avara UI, blocks/date-picker-theme.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  primary: {
    ring: "focus-within:ring-primary/30 focus-within:border-primary/30",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    bg: "bg-primary text-primary-foreground hover:bg-primary/90",
    bgSoft:
      "bg-primary/10 text-foreground hover:bg-primary/20",
    glow: "focus-within:border-primary/30",
  },
  indigo: {
    ring: "focus-within:ring-brand-2/30 focus-within:border-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white hover:bg-brand-2",
    bgSoft:
      "bg-brand-2/10 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] hover:bg-brand-2/15",
    glow: "focus-within:border-brand-2",
  },
  rose: {
    ring: "focus-within:ring-destructive/30 focus-within:border-destructive",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    bg: "bg-destructive text-white hover:bg-destructive",
    bgSoft:
      "bg-destructive/10 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] hover:bg-destructive/15",
    glow: "focus-within:border-destructive",
  },
  emerald: {
    ring: "focus-within:ring-brand-3/30 focus-within:border-brand-3",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    bg: "bg-brand-3 text-white hover:bg-brand-3",
    bgSoft:
      "bg-brand-3/10 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] hover:bg-brand-3/15",
    glow: "focus-within:border-brand-3",
  },
  zinc: {
    ring: "focus-within:ring-zinc-500/30 focus-within:border-zinc-500 dark:focus-within:ring-white/20 dark:focus-within:border-white",
    text: "text-zinc-900 dark:text-zinc-100",
    bg: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200",
    bgSoft:
      "bg-zinc-100 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-800",
    glow: " focus-within:border-zinc-900 dark:focus-within:border-white",
  },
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
  if (color && color.startsWith("#")) {
    const rgb = hexToRgb(color);
    return {
      theme: {
        ring: "focus-within:ring-[var(--theme-color)]/30 focus-within:border-[var(--theme-color)]",
        text: "text-[var(--theme-color)]",
        bg: "bg-[var(--theme-color)] text-white hover:opacity-90",
        bgSoft:
          "bg-[rgba(var(--theme-color-rgb),0.1)] text-[var(--theme-color)] hover:bg-[rgba(var(--theme-color-rgb),0.2)]",
        glow: "focus-within:border-[var(--theme-color)]",
      },
      style: {
        "--theme-color": color,
        "--theme-color-rgb": rgb,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
