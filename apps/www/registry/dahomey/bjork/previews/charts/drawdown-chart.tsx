"use client";

/**
 * Drawdown chart, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { usePreviewMode } from "../../use-preview-mode";
import { SimpleComponentDemoPage, ShellSwitch } from "../demo-shell";
import { DrawdownChart, createEquityCurve } from "../../charts/drawdown-chart";
import { getGalleryItem } from "../demo-shell";
import { DemoColumn } from "./_demo/controls";

const item = getGalleryItem("drawdown-chart");
const CURVE = createEquityCurve(17);

export default function Page() {
  const isPreview = usePreviewMode();
  const [showBench, setShowBench] = useState(false);
  function reset() {
    setShowBench(false);
  }


  return (
    <SimpleComponentDemoPage
      item={item}
      description="An equity curve linked to its underwater pane. The dashed line is the running peak, the red pane is how far below it you are, and the worst drawdowns are a keypress away: each one gets a bracket from peak to trough and a note with how long it took to recover. One crosshair reads both panes."
      dependencies={["motion/react"]}
      usageCode={`import { DrawdownChart } from "../../charts/drawdown-chart";

<DrawdownChart data={equity} topN={3} formatValue={(v) => \`$\${Math.round(v / 1000)}K\`} />`}
      previewScaleClassName="w-[320px]"
      previewCaptureScaleClassName="w-[780px] scale-[1.08]"
      onReset={reset}
      optionsDefaultOpen={false}
      controls={
        <>
          <ShellSwitch label="Benchmark" checked={showBench} onCheckedChange={setShowBench} />
        </>
      }
    >
      {isPreview ? (
        <div className="w-[740px]">
          <DrawdownChart data={CURVE.equity} height={420} ariaLabel="Strategy equity" />
        </div>
      ) : (
        <DemoColumn width={860}>
          <DrawdownChart data={CURVE.equity} benchmark={showBench ? CURVE.benchmark : undefined} height={420} ariaLabel="Strategy equity" />
        </DemoColumn>
      )}
    </SimpleComponentDemoPage>
  );
}
