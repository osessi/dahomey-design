"use client";

/**
 * Waitlist, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  primary: {
    bg: "bg-primary",
    bgSoft: "bg-primary/20",
    glow: "",
    // `stroke` and `ringGlow` are the SVG equivalents of `bg` and `glow`, used
    // by CircularProgress — an SVG arc takes a stroke colour, not a background.
    stroke: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    ringGlow: "",
  },
  indigo: {
    bg: "bg-brand-2",
    bgSoft: "bg-brand-2/20",
    glow: "",
    stroke: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    ringGlow: "",
  },
  rose: {
    bg: "bg-destructive",
    bgSoft: "bg-destructive/20",
    glow: "",
    stroke: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    ringGlow: "",
  },
  emerald: {
    bg: "bg-brand-3",
    bgSoft: "bg-brand-3/20",
    glow: "",
    stroke: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    ringGlow: "",
  },
  // Semantic colours used by `status`. Deliberately the conventional hues —
  // a failed upload should look failed on any brand.
  amber: {
    bg: "bg-primary",
    bgSoft: "bg-primary/20",
    glow: "",
    stroke: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    ringGlow: "",
  },
  red: {
    bg: "bg-destructive",
    bgSoft: "bg-destructive/20",
    glow: "",
    stroke: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    ringGlow: "",
  },
  zinc: {
    bg: "bg-zinc-900 dark:bg-zinc-100",
    bgSoft: "bg-zinc-500/20",
    glow: " ",
    stroke: "text-zinc-900 dark:text-zinc-100",
    ringGlow: "",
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
        bg: "bg-[var(--progress-custom)]",
        bgSoft: "bg-[var(--progress-custom-20)]",
        glow: "",
        stroke: "text-[var(--progress-custom)]",
        ringGlow: "",
      },
      style: {
        "--progress-custom": color,
        "--progress-custom-20": `rgba(${rgb}, 0.2)`,
        "--progress-custom-50": `rgba(${rgb}, 0.5)`,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
