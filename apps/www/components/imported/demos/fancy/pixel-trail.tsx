"use client";

/**
 * Traînée de pixels demo, from Fancy Components (https://www.fancycomponents.dev).
 * Copyright (c) 2024 Daniel Petho. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Demo from "@/registry/dahomey/fancy/examples/background/pixel-trail-demo";

export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <Demo />
    </div>
  );
}
