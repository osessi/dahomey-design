"use client";

/**
 * Drawing Cursor demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import DrawingCursor, {
  type DrawingCursorHandle,
} from "@/registry/dahomey/smoothui/drawing-cursor";
import { useRef } from "react";

const CLEAR_LABEL = "Clear";

export default function DrawingCursorDemo() {
  const handleRef = useRef<DrawingCursorHandle>(null);

  return (
    <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-foreground/10 bg-background">
      <DrawingCursor
        blend="source-over"
        className="h-80 w-full"
        color="var(--color-brand, var(--primary))"
        decay={900}
        lineWidth={4}
        ref={handleRef}
        smoothing={0.6}
        taper
      >
        <div className="flex h-80 w-full flex-col items-center justify-center gap-2 p-8 text-center" />
      </DrawingCursor>
      <button
        className="absolute right-4 bottom-4 rounded-md border border-foreground/10 bg-background px-3 py-1.5 text-xs hover:bg-muted/60"
        onClick={() => handleRef.current?.clear()}
        type="button"
      >
        {CLEAR_LABEL}
      </button>
    </div>
  );
}
