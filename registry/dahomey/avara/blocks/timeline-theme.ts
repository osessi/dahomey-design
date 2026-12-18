"use client";

/**
 * Timeline, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

const colorThemes: Record<string, Record<string, string>> = {
  primary: {
    bg: "bg-primary",
    on: "text-primary-foreground",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary/30",
    glow: "",
  },
  indigo: {
    bg: "bg-brand-2",
    on: "text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    glow: "",
  },
  rose: {
    bg: "bg-destructive",
    on: "text-white",
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border: "border-destructive",
    glow: "",
  },
  emerald: {
    bg: "bg-brand-3",
    on: "text-white",
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border: "border-brand-3",
    glow: "",
  },
  blue: {
    bg: "bg-primary",
    on: "text-white",
    text: "text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
    border: "border-primary",
    glow: "",
  },
  violet: {
    bg: "bg-brand-2",
    on: "text-white",
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    glow: "",
  },
  zinc: {
    bg: "bg-zinc-900 dark:bg-zinc-100",
    on: "text-white dark:text-zinc-900",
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

const relLuminance = (rgb: string) => {
  const [r, g, b] = rgb.split(",").map((n) => {
    const v = Number(n.trim()) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const getThemeStyles = (color: string) => {
  if (color && color.startsWith("#")) {
    const rgb = hexToRgb(color);
    return {
      theme: {
        bg: "bg-[var(--timeline-color)]",
        on: "text-[var(--timeline-on-color)]",
        text: "text-[var(--timeline-color)]",
        border: "border-[var(--timeline-color)]",
        glow: "",
      },
      style: {
        "--timeline-color": color,
        "--timeline-on-color":
          relLuminance(rgb) > 0.45 ? "#09090b" : "#ffffff",
        "--timeline-glow": `rgba(${rgb}, 0.5)`,
      } as React.CSSProperties,
    };
  }
  return { theme: colorThemes[color] || colorThemes.primary, style: {} };
};
