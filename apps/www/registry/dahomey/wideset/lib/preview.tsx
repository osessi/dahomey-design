"use client";

/**
 * cn(), from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createContext } from "react";

/**
 * Where a preview of Dahomey Design shows an item: its frame. Popovers, menus and dialogs open
 * inside it (not over the page), and dialogs do not lock the page. In an app nothing provides it:
 * they portal to the body and behave as Wideset intends.
 */
export const PreviewFrame = createContext<HTMLElement | null>(null);
export const PreviewMode = createContext(false);

const keep = (event: Event) => event.preventDefault();

/**
 * In a preview, an open layer stays open while the visitor looks around the page (several
 * previews are open at once) and does not take the focus when it opens; its own close control
 * still closes it. In an app nothing provides PreviewMode and it behaves as Wideset intends.
 */
export const previewLayer = { onOpenAutoFocus: keep, onInteractOutside: keep };

