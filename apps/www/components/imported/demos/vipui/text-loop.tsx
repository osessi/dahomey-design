"use client";

/**
 * Mot qui défile demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TextLoop } from "@/registry/dahomey/vipui/ui/text-loop";

const roles = ["designers", "engineers", "writers", "founders"];

function TextLoopDemo() {
  return (
    <p className="text-2xl font-semibold tracking-tight">
      Built for <TextLoop values={roles} className="text-muted-foreground" />
    </p>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Mot qui défile</h2>
      <TextLoopDemo />
    </>
  );
}
