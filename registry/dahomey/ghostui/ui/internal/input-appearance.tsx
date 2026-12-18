"use client";

/**
 * Input appearance context (internal), from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext } from "react";

export type InputSurfaceVariant = "outline" | "subtle";

/** Explicit field presentation only; Base UI continues to own validation. */
export const InputAppearanceContext = createContext<{
  variant?: InputSurfaceVariant;
  disabled?: boolean;
  invalid?: boolean;
}>({});
