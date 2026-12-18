"use client";

/**
 * Avara UI, blocks/animated-typography-theme.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, string> = {
  primary: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
  indigo: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
  rose: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
  emerald: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
  zinc: "text-zinc-900 dark:text-zinc-100",
  default: "text-foreground",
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
      className: "text-[var(--typo-color)]",
      style: {
        "--typo-color": color,
        "--typo-rgb": rgb,
      } as React.CSSProperties,
    };
  }
  return { className: colorThemes[color] || colorThemes.primary, style: {} };
};
