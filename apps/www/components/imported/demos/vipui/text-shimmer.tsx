"use client";

/**
 * Texte en attente demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextShimmer } from "@/registry/dahomey/vipui/ui/text-shimmer";

function TextShimmerDemo() {
  return (
    <p className="text-sm font-medium">
      <TextShimmer>Searching 24 sources</TextShimmer>
    </p>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Texte en attente</h2>
      <TextShimmerDemo />
    </>
  );
}
