"use client";

/**
 * API Playground, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

export interface ApiThemeStyles {
  bg: string;
  text: string;
  border: string;
  tabBorder?: string;
  checkboxBorder?: string;
  glow: string;
}

const colorThemes: Record<string, ApiThemeStyles> = {
  primary: {
    bg: "bg-primary text-primary-foreground",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30",
    tabBorder: "border-primary",
    checkboxBorder: "border-primary",
    glow: "",
  },
  default: {
    bg: "bg-primary text-primary-foreground",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30",
    tabBorder: "border-primary",
    checkboxBorder: "border-primary",
    glow: "",
  },
  lavender: {
    bg: "bg-brand-2 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2/40",
    tabBorder: "border-brand-2",
    checkboxBorder: "border-brand-2",
    glow: "",
  },
  indigo: {
    bg: "bg-brand-2 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    tabBorder: "border-brand-2",
    checkboxBorder: "border-brand-2",
    glow: "",
  },
  rose: {
    bg: "bg-destructive text-white",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border: "border-destructive",
    tabBorder: "border-destructive",
    checkboxBorder: "border-destructive",
    glow: "",
  },
  emerald: {
    bg: "bg-brand-3 text-white",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border: "border-brand-3",
    tabBorder: "border-brand-3",
    checkboxBorder: "border-brand-3",
    glow: "",
  },
  zinc: {
    bg: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
    text: "text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-900 dark:border-zinc-100",
    tabBorder: "border-zinc-900 dark:border-zinc-100",
    checkboxBorder: "border-zinc-900 dark:border-zinc-100",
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

const themeVarsMap: Record<string, { color: string; glow: string }> = {
  primary: { color: "var(--primary)", glow: "var(--primary)" },
  default: { color: "var(--primary)", glow: "var(--primary)" },
  lavender: { color: "var(--brand-2)", glow: "color-mix(in srgb, var(--brand-2) 35%, transparent)" },
  indigo: { color: "var(--primary)", glow: "color-mix(in srgb, var(--primary) 30%, transparent)" },
  rose: { color: "var(--destructive)", glow: "color-mix(in srgb, var(--destructive) 30%, transparent)" },
  emerald: { color: "var(--brand-3)", glow: "color-mix(in srgb, var(--brand-3) 30%, transparent)" },
  zinc: { color: "#18181b", glow: "rgba(255, 255, 255, 0.2)" },
};

export const getThemeStyles = (color: string) => {
  if (color && color.startsWith("#")) {
    const rgb = hexToRgb(color);
    return {
      theme: {
        bg: "bg-[var(--api-color)] text-white",
        text: "text-[var(--api-color)]",
        border: "border-[var(--api-color)]",
        tabBorder: "border-[var(--api-color)]",
        checkboxBorder: "border-[var(--api-color)]",
        glow: "",
      },
      style: {
        "--api-color": color,
        "--api-glow": `rgba(${rgb}, 0.3)`,
      } as React.CSSProperties,
    };
  }

  const resolvedTheme = colorThemes[color] || colorThemes.primary;
  const vars = themeVarsMap[color] || themeVarsMap.primary;

  return {
    theme: resolvedTheme,
    style: {
      "--api-color": vars.color,
      "--api-glow": vars.glow,
    } as React.CSSProperties,
  };
};
