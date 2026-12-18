"use client";

/**
 * Animated Timeline, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  primary: {
    bg: "bg-primary",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30",
    glow: "",
  },
  indigo: {
    bg: "bg-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    glow: "",
  },
  rose: {
    bg: "bg-destructive",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border: "border-destructive",
    glow: "",
  },
  emerald: {
    bg: "bg-brand-3",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border: "border-brand-3",
    glow: "",
  },
  blue: {
    bg: "bg-primary",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary",
    glow: "",
  },
  violet: {
    bg: "bg-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    glow: "",
  },
  zinc: {
    bg: "bg-zinc-900 dark:bg-zinc-100",
    text: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-900 dark:border-zinc-100",
    glow: " ",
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
    const rgbStr = hexToRgb(color);

    return {
      theme: {
        bg: "bg-[var(--atl-color)]",
        text: "text-[var(--atl-color)]",
        border: "border-[var(--atl-color)]",
        glow: "",
      },
      style: {
        "--atl-color": color,
        "--atl-glow": `rgba(${rgbStr}, 0.5)`,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
