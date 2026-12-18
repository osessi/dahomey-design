"use client";

/**
 * Cancel subscription demo, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PreviewFrame, PreviewMode } from "@/registry/dahomey/wideset/lib/preview";
import Block from "@/registry/dahomey/wideset/blocks/cancel-subscription";

export default function Preview() {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setFrame} className="relative isolate h-full w-full overflow-hidden text-left">
      <PreviewMode.Provider value>
        <PreviewFrame.Provider value={frame}>
          <Block />
        </PreviewFrame.Provider>
      </PreviewMode.Provider>
    </div>
  );
}
