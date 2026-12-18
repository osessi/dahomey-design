"use client";

import { TraceWaterfall } from "@/components/ui/knowns/trace-waterfall/trace-waterfall";
import { useScriptedRun } from "./_kit";

export default function Demo() {
  const run = useScriptedRun({ loop: 6 });
  return (
    <div className="w-[920px]">
      <TraceWaterfall run={run} title="Étude des résiliations" maxHeight={420} />
    </div>
  );
}
