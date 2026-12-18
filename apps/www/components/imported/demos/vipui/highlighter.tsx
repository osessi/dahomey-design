"use client";

/**
 * Surligneur animé demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Highlighter } from "@/registry/dahomey/vipui/ui/highlighter";

function HighlighterDemo() {
  return (
    <p className="max-w-md text-xl leading-8 tracking-tight">
      Plan the launch, write the copy, and{" "}
      <Highlighter>ship on the same day</Highlighter>.
    </p>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Surligneur animé</h2>
      <HighlighterDemo />
    </>
  );
}
