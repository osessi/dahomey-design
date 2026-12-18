"use client";

/**
 * Trace waterfall demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TraceWaterfall } from "@/registry/dahomey/knowns/trace-waterfall/trace-waterfall";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun({ loop: 6 });
  return (
    <div className="w-[920px]">
      <TraceWaterfall run={run} title="Étude des résiliations" maxHeight={420} />
    </div>
  );
}
