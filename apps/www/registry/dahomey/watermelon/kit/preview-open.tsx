"use client";

/**
 * PreviewOpen (Dahomey), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext } from "react";

/**
 * Set inside a catalogue preview to the preview's own frame: popovers, menus and hover cards open at
 * rest, inside that frame, so the open state shows without leaving the card. Null (off) in an app.
 */
export const PreviewOpen = createContext<HTMLElement | null>(null);
