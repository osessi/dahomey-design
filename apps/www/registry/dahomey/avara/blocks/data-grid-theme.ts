"use client";

/**
 * Data Grid, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  primary: {
    outline: "outline-[var(--primary)]",
    bgActive: "bg-primary/10",
    handle: "bg-primary",
    headerBg: "bg-primary/10 dark:bg-primary/20 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    btnBg: "bg-primary text-primary-foreground hover:opacity-90",
  },
  indigo: {
    outline: "outline-brand-2",
    bgActive: "bg-brand-2/10",
    handle: "bg-brand-2",
    headerBg: "bg-brand-2/10 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    btnBg: "bg-brand-2 hover:bg-brand-2 text-white",
  },
  rose: {
    outline: "outline-destructive",
    bgActive: "bg-destructive/10",
    handle: "bg-destructive",
    headerBg: "bg-destructive/10 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    btnBg: "bg-destructive hover:bg-destructive text-white",
  },
  emerald: {
    outline: "outline-brand-3",
    bgActive: "bg-brand-3/10",
    handle: "bg-brand-3",
    headerBg: "bg-brand-3/10 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    btnBg: "bg-brand-3 hover:bg-brand-3 text-white",
  },
  blue: {
    outline: "outline-primary",
    bgActive: "bg-primary/10",
    handle: "bg-primary",
    headerBg: "bg-primary/10 text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    btnBg: "bg-primary hover:bg-primary text-white",
  },
  zinc: {
    outline: "outline-zinc-900 dark:outline-zinc-100",
    bgActive: "bg-zinc-100 dark:bg-zinc-800",
    handle: "bg-zinc-900 dark:bg-zinc-100",
    headerBg: "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100",
    btnBg: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200",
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
        outline: "",
        bgActive: "bg-[rgba(var(--grid-color-rgb),0.1)]",
        handle: "bg-[var(--grid-color)]",
        headerBg: "bg-[rgba(var(--grid-color-rgb),0.12)] text-[var(--grid-color)]",
        btnBg: "bg-[var(--grid-color)] text-white hover:opacity-90",
      },
      style: {
        "--grid-color": color,
        "--grid-color-rgb": rgb,
        outlineColor: color,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
