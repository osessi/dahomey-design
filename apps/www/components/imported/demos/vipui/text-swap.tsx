"use client";

/**
 * Titre qui change demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { TextSwap } from "@/registry/dahomey/vipui/ui/text-swap";

const services = ["Identity", "Editorial", "Motion"];

function TextSwapDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className="text-sm text-muted-foreground">Studio services</p>
      <p className="text-5xl leading-tight font-semibold tracking-[-0.06em]">
        <TextSwap value={services[index]} aria-live="polite" />
      </p>
      <Button
        size="sm"
        variant="secondary"
        onPress={() => setIndex((current) => (current + 1) % services.length)}
      >
        Next service
      </Button>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Titre qui change</h2>
      <TextSwapDemo />
    </>
  );
}
