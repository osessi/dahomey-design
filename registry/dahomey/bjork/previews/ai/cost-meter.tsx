"use client";

/**
 * Cost meter, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CostMeter, SAMPLE_USAGE, type CostPeriod } from "../../ai/cost-meter";
import { ShellActions, SimpleComponentDemoPage } from "../demo-shell";
import { BjorkButton } from "../../primitives/button";
import { usePreviewMode } from "../../use-preview-mode";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("cost-meter");

function Demo({
  period,
  extra,
  onPeriodChange,
}: {
  period: CostPeriod;
  extra: number;
  onPeriodChange: (period: CostPeriod) => void;
}) {
  const isPreview = usePreviewMode();
  const usage = SAMPLE_USAGE.periods[period];

  if (isPreview) {
    // Posed frame: 30 days at 72% of the budget, crosshair on Oct 4.
    const p = SAMPLE_USAGE.periods["30d"];
    return (
      <div className="w-[min(520px,calc(100vw-56px))]">
        <CostMeter
          spend={p.spend}
          budget={p.budget}
          breakdown={p.breakdown}
          history={SAMPLE_USAGE.history}
          defaultPeriod="30d"
          defaultActivePoint={9}
        />
      </div>
    );
  }

  return (
    <div className="flex w-[min(520px,calc(100vw-56px))] flex-col items-stretch gap-6">
      <CostMeter
        spend={usage.spend + extra}
        budget={usage.budget}
        breakdown={usage.breakdown}
        history={SAMPLE_USAGE.history}
        period={period}
        onPeriodChange={onPeriodChange}
      />
    </div>
  );
}

export default function Page() {
  const [period, setPeriod] = useState<CostPeriod>("30d");
  const [extra, setExtra] = useState(0);
  const usage = SAMPLE_USAGE.periods[period];

  const reset = () => setExtra(0);

  return (
    <SimpleComponentDemoPage
      item={item}
      description="Spend against a budget: a figure that springs to new totals, a budget bar that turns amber at 80% and red past 100%, a per-model breakdown with cache savings, and a 14-day sparkline you can scrub with the arrow keys."
      dependencies={["motion/react", "clsx", "tailwind-merge"]}
      usageCode={`import { CostMeter, SAMPLE_USAGE } from "../../ai/cost-meter";

export function Usage() {
  const month = SAMPLE_USAGE.periods["30d"];
  return (
    <CostMeter
      spend={month.spend}
      budget={month.budget}
      breakdown={month.breakdown}
      history={SAMPLE_USAGE.history}
      defaultPeriod="30d"
    />
  );
}`}
      previewScaleClassName="w-[360px]"
      previewCaptureScaleClassName="w-[520px] scale-[0.95]"
      optionsDefaultOpen={false}
      onReset={reset}
      controls={
        <ShellActions>
          <BjorkButton variant="secondary" size="sm" onClick={() => setExtra((x) => x + usage.budget * 0.09)}>
            Run a long job
          </BjorkButton>
          <BjorkButton variant="ghost" size="sm" onClick={reset}>
            Reset
          </BjorkButton>
        </ShellActions>
      }
    >
      <Demo
        period={period}
        extra={extra}
        onPeriodChange={(p) => {
          setPeriod(p);
          setExtra(0);
        }}
      />
    </SimpleComponentDemoPage>
  );
}
