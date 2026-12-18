"use client";

/**
 * Hover Media demo, from tweenly (https://trytweenly.vercel.app).
 * Copyright (c) 2026 Manjunath Irukulla. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The hover media as its docs show it: a sentence whose words reveal a picture (Dahomey's own photos).
import { HoverMedia } from "@/registry/dahomey/tweenly/hover-media/hover-media";

export default function HoverMediaDemo() {
  return (
    <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">
      Every morning the{" "}
      <HoverMedia src="/demo-media/photos/ganvie-pirogue.webp" alt="Pirogues on Lake Nokoué" className="font-medium text-foreground underline underline-offset-4">
        pirogues
      </HoverMedia>{" "}
      cross the lake to the{" "}
      <HoverMedia src="/demo-media/photos/ganvie-maison.webp" alt="A stilt house in Ganvié" className="font-medium text-foreground underline underline-offset-4">
        stilt houses
      </HoverMedia>
      .
    </p>
  );
}
