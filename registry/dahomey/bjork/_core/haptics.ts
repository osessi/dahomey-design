"use client";

/**
 * BJORK UI, _core/haptics.ts, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// A short vibration on devices that have the Vibration API; nothing elsewhere.
export type HapticInput = number | number[] | "light" | "medium" | "heavy" | "success" | "warning" | "error" | "selection" | string;
export type TriggerOptions = { intensity?: number };

const PATTERNS: Record<string, number | number[]> = { light: 8, selection: 6, medium: 14, heavy: 22, success: [10, 40, 14], warning: [16, 50, 16], error: [24, 40, 24] };

export function useWebHaptics() {
  return {
    trigger: async (pattern: HapticInput = "light", _options?: TriggerOptions) => {
      const value = typeof pattern === "string" ? (PATTERNS[pattern] ?? 8) : pattern;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(value);
    },
  };
}
