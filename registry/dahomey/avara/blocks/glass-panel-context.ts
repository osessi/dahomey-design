"use client";

/**
 * Avara UI, blocks/glass-panel-context.ts, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext, useContext } from "react";

/**
 * The page's surface treatment. `glass` is frosted panels over an aurora;
 * `solid` is plain theme cards with an ordinary shadow on a flat ground.
 */
export type SurfaceVariant = "glass" | "solid" | "liquid-glass";

/** Set by `GlassBackdrop` for every `GlassPanel` inside it. */
export const SurfaceContext = createContext<SurfaceVariant>("glass");

/** The surface variant of the enclosing `GlassBackdrop`. */
export const useSurface = () => useContext(SurfaceContext);
