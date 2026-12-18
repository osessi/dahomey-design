"use client";

/**
 * Cart, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  // `default` is set to this after the table, so it follows the theme's primary.
  primary: {
    bg: "bg-primary hover:bg-primary/90 text-primary-foreground",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30",
    bgSoft: "bg-primary/10",
    ring: "focus:ring-primary",
  },
  indigo: {
    bg: "bg-brand-2 hover:bg-brand-2 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    bgSoft: "bg-brand-2/10",
    ring: "focus:ring-brand-2",
  },
  rose: {
    bg: "bg-destructive hover:bg-destructive text-white",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border: "border-destructive",
    bgSoft: "bg-destructive/10",
    ring: "focus:ring-destructive",
  },
  emerald: {
    bg: "bg-brand-3 hover:bg-brand-3 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border: "border-brand-3",
    bgSoft: "bg-brand-3/10",
    ring: "focus:ring-brand-3",
  },
  zinc: {
    bg: "bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 text-white",
    text: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-900 dark:border-zinc-100",
    bgSoft: "bg-zinc-100 dark:bg-zinc-800/50",
    ring: "focus:ring-zinc-900 dark:focus:ring-zinc-100",
  },
};

colorThemes.default = colorThemes.primary;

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
        bg: "bg-[var(--theme-color)] text-white hover:opacity-90",
        text: "text-[var(--theme-color)]",
        border: "border-[var(--theme-color)]",
        bgSoft: "bg-[rgba(var(--theme-color-rgb),0.1)]",
        ring: "focus:ring-[var(--theme-color)]",
      },
      style: {
        "--theme-color": color,
        "--theme-color-rgb": rgb,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
