"use client";

/**
 * Barres de progression demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Button } from "@/registry/dahomey/vipui/ui/button";
import { ProgressBar } from "@/registry/dahomey/vipui/ui/progress-bar";

function ProgressBarDemo() {
  const [value, setValue] = useState(40);

  return (
    <div className="grid w-full max-w-md gap-4">
      <ProgressBar label="Uploading assets" value={value} />
      <ProgressBar label="Preparing previews" isIndeterminate />
      <div>
        <Button
          variant="secondary"
          size="sm"
          onPress={() =>
            setValue((current) => (current >= 100 ? 0 : current + 20))
          }
        >
          {value >= 100 ? "Restart" : "Advance progress"}
        </Button>
      </div>
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Barres de progression</h2>
      <ProgressBarDemo />
    </>
  );
}
