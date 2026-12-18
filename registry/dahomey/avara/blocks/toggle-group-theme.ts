"use client";

/**
 * Avara UI, blocks/toggle-group-theme.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  // The theme's own accent, so a group follows whatever `--primary` the
  // consumer set — the same contract Button and Input honour.
  primary: {
    bg: "bg-primary text-primary-foreground",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] bg-primary/10",
  },
  indigo: {
    bg: "bg-brand-2 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border:
      "border-brand-2 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] bg-brand-2/10",
  },
  rose: {
    bg: "bg-destructive text-white",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border:
      "border-destructive text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] bg-destructive/10",
  },
  emerald: {
    bg: "bg-brand-3 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border:
      "border-brand-3 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] bg-brand-3/10",
  },
  zinc: {
    bg: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
    text: "text-zinc-900 dark:text-zinc-100",
    border:
      "border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800",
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
        bg: "bg-[var(--toggle-color)] text-white",
        text: "text-[var(--toggle-color)]",
        border:
          "border-[var(--toggle-color)] text-[var(--toggle-color)] bg-[rgba(var(--toggle-rgb),0.1)]",
      },
      style: {
        "--toggle-color": color,
        "--toggle-rgb": rgb,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
