"use client";

/**
 * Rolling Text demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import RollingText from "@/registry/dahomey/smoothui/rolling-text";
import { useState } from "react";
import { DemoOptionButton, DemoOptionsPanel } from "./_demo-options";

export default function RollingTextDemo() {
  const [runId, setRunId] = useState(0);
  return (
    <div className="grid min-h-56 w-full place-items-center">
      <RollingText
        className="font-allo-display font-semibold text-5xl tracking-tight"
        key={runId}
        rampLength={6}
        text="Fieldwork"
      />
      <DemoOptionsPanel>
        <DemoOptionButton onClick={() => setRunId((id) => id + 1)}>
          Replay
        </DemoOptionButton>
      </DemoOptionsPanel>
    </div>
  );
}
