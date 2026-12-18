"use client";

/**
 * Avara UI, blocks/input-theme.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

/** The class set one colour gives the block. */
export interface InputTheme {
  ring: string;
  text: string;
  bg: string;
  bgSoft: string;
  glow: string;
  dragActive: string;
}

const PRIMARY: InputTheme = {
  ring: "focus-within:ring-primary/25 focus-within:border-primary",
  text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
  bg: "bg-primary text-primary-foreground",
  bgSoft: "bg-primary/10 text-foreground",
  glow: "focus-within:border-primary",
  dragActive: "border-primary bg-primary/10",
};

const colorThemes: Record<string, InputTheme> = {
  primary: PRIMARY,
  lavender: {
    ring: "focus-within:ring-brand-2/30 focus-within:border-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white",
    bgSoft:
      "bg-brand-2/10 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    glow: "focus-within:border-brand-2",
    dragActive: "border-brand-2 bg-brand-2/10",
  },
  indigo: {
    ring: "focus-within:ring-brand-2/30 focus-within:border-brand-2",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white",
    bgSoft:
      "bg-brand-2/10 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    glow: "focus-within:border-brand-2",
    dragActive: "border-brand-2 bg-brand-2/10",
  },
  rose: {
    ring: "focus-within:ring-destructive/30 focus-within:border-destructive",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    bg: "bg-destructive text-white",
    bgSoft: "bg-destructive/10 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    glow: "focus-within:border-destructive",
    dragActive: "border-destructive bg-destructive/10",
  },
  emerald: {
    ring: "focus-within:ring-brand-3/30 focus-within:border-brand-3",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    bg: "bg-brand-3 text-white",
    bgSoft:
      "bg-brand-3/10 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    glow: "focus-within:border-brand-3",
    dragActive: "border-brand-3 bg-brand-3/10",
  },
  zinc: {
    ring: "focus-within:ring-zinc-500/30 focus-within:border-zinc-500 dark:focus-within:ring-white/20 dark:focus-within:border-white",
    text: "text-zinc-900 dark:text-zinc-100",
    bg: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900",
    bgSoft: "bg-zinc-100 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100",
    glow: " focus-within:border-zinc-900 dark:focus-within:border-white",
    dragActive:
      "border-zinc-900 dark:border-zinc-100 bg-zinc-100 dark:bg-zinc-800/50",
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
    ? `${parseInt(result[1] ?? "63", 16)}, ${parseInt(result[2] ?? "66", 16)}, ${parseInt(result[3] ?? "f1", 16)}`
    : "99, 102, 241";
};

export const getThemeStyles = (color: string): { theme: InputTheme; style: React.CSSProperties } => {
  if (color && color.startsWith("#")) {
    const rgb = hexToRgb(color);
    return {
      theme: {
        ring: "focus-within:ring-[var(--theme-color)]/30 focus-within:border-[var(--theme-color)]",
        text: "text-[var(--theme-color)]",
        bg: "bg-[var(--theme-color)] text-white hover:opacity-90",
        bgSoft:
          "bg-[rgba(var(--theme-color-rgb),0.1)] text-[var(--theme-color)]",
        glow: "focus-within:border-[var(--theme-color)]",
        dragActive:
          "border-[var(--theme-color)] bg-[rgba(var(--theme-color-rgb),0.05)]",
      },
      style: {
        "--theme-color": color,
        "--theme-color-rgb": rgb,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] ?? PRIMARY, style: {} };
};
