"use client";

/**
 * Ember Path demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Title } from "./_demo-kit";
import { EmberPath } from "@/registry/dahomey/glint/ember-path";

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <EmberPath {...p} />
      <Title>Ember Path</Title>
    </>
  );
}
