"use client";

/**
 * Pricing, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";

export type PricingColor = "indigo" | "rose" | "emerald" | "zinc" | string;

const colorThemes: Record<string, Record<string, string>> = {
  indigo: {
    text: "text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    bg: "bg-brand-2 text-white",
    bgSoft:
      "bg-brand-2/15 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))]",
    border: "border-brand-2",
    shadow: "",
    gradient: "bg-brand-2",
    gradientSoft:
      "bg-brand-2/15",
    ring: "ring-brand-2",
    slider:
      "accent-brand-2 [&::-webkit-slider-thumb]:bg-brand-2",
    fill: "fill-brand-2",
  },
  rose: {
    text: "text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    bg: "bg-destructive text-white",
    bgSoft: "bg-destructive/15 text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]",
    border: "border-destructive",
    shadow: "",
    gradient: "bg-destructive",
    gradientSoft:
      "bg-destructive/15",
    ring: "ring-destructive",
    slider:
      "accent-destructive [&::-webkit-slider-thumb]:bg-destructive",
    fill: "fill-destructive",
  },
  emerald: {
    text: "text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    bg: "bg-brand-3 text-white",
    bgSoft:
      "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]",
    border: "border-brand-3",
    shadow: "",
    gradient: "bg-brand-3",
    gradientSoft:
      "bg-brand-3/15",
    ring: "ring-brand-3",
    slider:
      "accent-brand-3 [&::-webkit-slider-thumb]:bg-brand-3",
    fill: "fill-brand-3",
  },
  zinc: {
    text: "text-zinc-900 dark:text-zinc-100",
    bg: "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900",
    bgSoft: "bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100",
    border: "border-zinc-900 dark:border-zinc-100",
    shadow: "shadow-zinc-900/20 dark:shadow-white/10",
    gradient: "bg-zinc-800 dark:bg-zinc-200",
    gradientSoft:
      "bg-zinc-200 dark:bg-zinc-800/50",
    ring: "ring-zinc-900 dark:ring-zinc-100",
    slider:
      "accent-zinc-900 dark:accent-zinc-100 [&::-webkit-slider-thumb]:bg-zinc-900 dark:[&::-webkit-slider-thumb]:bg-zinc-100",
    fill: "fill-zinc-900 dark:fill-zinc-100",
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

export const getThemeStyles = (color: PricingColor = "primary") => {
  if (color === "primary") {
    return {
      theme: {
        text: "text-[var(--pricing-accent)]",
        bg: "bg-[var(--pricing-accent)] text-[var(--pricing-on)]",
        bgSoft: "bg-[var(--pricing-accent)]/10 text-[var(--pricing-accent)]",
        border: "border-[var(--pricing-accent)]",
        shadow: "",
        gradient: "from-[var(--pricing-accent)] to-[var(--pricing-accent)]/80",
        gradientSoft:
          "from-[var(--pricing-accent)]/10 to-transparent dark:from-[var(--pricing-accent)]/10 dark:to-transparent",
        ring: "ring-[var(--pricing-accent)]",
        slider:
          "accent-[var(--pricing-accent)] [&::-webkit-slider-thumb]:bg-[var(--pricing-accent)]",
        fill: "fill-[var(--pricing-accent)]",
      },
      style: {
        "--pricing-accent": "var(--primary)",
        "--pricing-on": "var(--primary-foreground)",
      } as React.CSSProperties,
    };
  }

  if (colorThemes[color]) {
    return { theme: colorThemes[color], style: {} };
  }

  const rgb = hexToRgb(color);
  return {
    theme: {
      text: "text-[var(--pricing-accent)]",
      bg: "bg-[var(--pricing-accent)] text-white",
      bgSoft: "bg-[var(--pricing-accent)]/10 text-[var(--pricing-accent)]",
      border: "border-[var(--pricing-accent)]",
      shadow: "",
      gradient: "from-[var(--pricing-accent)] to-[var(--pricing-accent)]/80",
      gradientSoft: "from-[var(--pricing-accent)]/10 to-transparent",
      ring: "ring-[var(--pricing-accent)]",
      slider:
        "accent-[var(--pricing-accent)] [&::-webkit-slider-thumb]:bg-[var(--pricing-accent)]",
      fill: "fill-[var(--pricing-accent)]",
    },
    style: {
      "--pricing-accent": color,
      "--pricing-rgb": rgb,
    } as React.CSSProperties,
  };
};
