"use client";

/**
 * Alert Dialog demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AlertDialog } from "@/registry/dahomey/glint/alert-dialog";

const fakeDelete = () => new Promise((resolve) => setTimeout(resolve, 1200));

export default function Demo(p: Record<string, unknown>) {
  // Rendered open and contained so the preview stage shows it; users get a true modal by default.
  return <AlertDialog title="Delete this project?" {...p} onConfirm={fakeDelete} defaultOpen position="absolute" />;
}
