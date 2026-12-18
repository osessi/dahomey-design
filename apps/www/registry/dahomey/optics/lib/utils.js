/**
 * Utils, from Optics (https://optics.agusmayol.com.ar).
 * Copyright (c) 2025 Agustín Mayol. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
	return twMerge(clsx(inputs));
}
