"use client";

/**
 * Dumbbell chart, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { usePreviewMode } from "../../use-preview-mode";
import { SimpleComponentDemoPage, ShellSegmented } from "../demo-shell";
import { DumbbellChart, type DumbbellRow, type DumbbellSort } from "../../charts/dumbbell-chart";
import { formatCompact, formatSigned } from "../../charts/_kit/scale";
import { getGalleryItem } from "../demo-shell";
import { DemoColumn } from "./_demo/controls";

const item = getGalleryItem("dumbbell-chart");

// Illustrative median base salary by role. Not real compensation data.
const ROWS: DumbbellRow[] = [
  { id: "ml", label: "ML engineer", a: 148000, b: 196000 },
  { id: "sre", label: "Site reliability", a: 136000, b: 162000 },
  { id: "fe", label: "Frontend", a: 118000, b: 131000 },
  { id: "be", label: "Backend", a: 128000, b: 149000 },
  { id: "design", label: "Product design", a: 112000, b: 128000 },
  { id: "pm", label: "Product manager", a: 134000, b: 151000 },
  { id: "data", label: "Data analyst", a: 92000, b: 99000 },
  { id: "qa", label: "QA engineer", a: 96000, b: 94000 },
  { id: "sec", label: "Security", a: 138000, b: 171000 },
];
const YEARS: [string, string] = ["2020", "2025"];
const money = (v: number) => `$${formatCompact(v, 0)}`;
const gap = (g: number) => formatSigned(g, (n) => `$${formatCompact(n, 0)}`);

export default function Page() {
  const isPreview = usePreviewMode();
  const [sort, setSort] = useState<DumbbellSort>("gap");
  function reset() {
    setSort("gap");
  }


  return (
    <SimpleComponentDemoPage
      item={item}
      description="The gap between two values for every row: a hollow ring for where it started and an accent dot for where it ended. Re-sort by gap, start, end or name and each row glides to its new rank instead of jumping. S cycles the sort from the keyboard."
      dependencies={["motion/react"]}
      usageCode={`import { DumbbellChart } from "../../charts/dumbbell-chart";

<DumbbellChart
  labels={["2020", "2025"]}
  rows={[
    { id: "ml", label: "ML engineer", a: 148000, b: 196000 },
    { id: "qa", label: "QA engineer", a: 96000, b: 94000 },
  ]}
  defaultSort="gap"
/>`}
      previewScaleClassName="w-[320px]"
      previewCaptureScaleClassName="w-[700px] scale-[1.12]"
      onReset={reset}
      optionsDefaultOpen={false}
      controls={
        <>
          <ShellSegmented
            label="Sort"
            value={sort}
            onChange={setSort}
            options={[
              { label: "Gap", value: "gap" },
              { label: "2025", value: "b" },
              { label: "2020", value: "a" },
              { label: "Name", value: "label" },
            ]}
          />
        </>
      }
    >
      {isPreview ? (
        <div className="w-[660px]">
          <DumbbellChart rows={ROWS} labels={YEARS} formatValue={money} formatGap={gap} rowHeight={36} activeId="ml" ariaLabel="Median salary by role" />
        </div>
      ) : (
        <DemoColumn width={720}>
          <DumbbellChart rows={ROWS} labels={YEARS} sort={sort} onSortChange={setSort} formatValue={money} formatGap={gap} rowHeight={34} ariaLabel="Median salary by role" />
        </DemoColumn>
      )}
    </SimpleComponentDemoPage>
  );
}
