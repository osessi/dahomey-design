"use client";

/**
 * Panneau qui se déploie demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { LayoutMorph } from "@/registry/dahomey/vipui/ui/layout-morph";

const updates = [
  "Draft saved. Only you can see it.",
  "Published. Subscribers get it in the next digest, and search engines index it within a day.",
];

function LayoutMorphDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <LayoutMorph
        aria-live="polite"
        contentKey={index}
        className="rounded-xl border border-border bg-card px-5 py-4 text-sm leading-6"
      >
        {updates[index]}
      </LayoutMorph>
      <div>
        <Button
          size="sm"
          variant="secondary"
          onPress={() => setIndex((value) => (value + 1) % updates.length)}
        >
          {index === 0 ? "Publish" : "Edit draft"}
        </Button>
      </div>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Panneau qui se déploie</h2>
      <LayoutMorphDemo />
    </>
  );
}
