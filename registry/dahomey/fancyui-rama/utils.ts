/**
 * Fancy UI, utils.ts, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge class names with Tailwind-aware conflict resolution. Mirrors src/lib/utils.ts. */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs));
}
