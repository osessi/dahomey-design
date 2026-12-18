"use client";

/**
 * API reference table, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode, usePreviewSearchParam } from "../../use-preview-mode";
import { SimpleComponentDemoPage } from "../demo-shell";
import { ApiReferenceTable } from "../../tables/api-reference-table";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("api-reference-table");

export default function ApiReferenceTableDemo() {
  const isPreview = usePreviewMode();
  const previewTheme = usePreviewSearchParam("theme");
  const tableTheme = previewTheme === "light" || previewTheme === "dark" ? previewTheme : "auto";

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A parameter reference for API docs. Path, query and body params sit in tabs, nested object fields expand in place with an indent guide, union types wrap as chips, and every name carries a copyable deep link."
      usageCode={`import { ApiReferenceTable, type ApiSection } from "../../tables/api-reference-table";

const sections: ApiSection[] = [
  {
    id: "body",
    label: "Body",
    params: [
      { name: "amount", type: "integer", required: true, description: "Amount in the smallest currency unit." },
      {
        name: "destination",
        type: "object",
        required: true,
        description: "Where the funds land.",
        children: [
          { name: "type", type: '"bank_account" | "debit_card"', required: true, description: "Kind of destination." },
        ],
      },
      { name: "source_balance", type: "string", deprecated: "Use \`source_type\` instead.", description: "Balance to draw from." },
    ],
  },
];

<ApiReferenceTable
  title="Create a payout"
  method="POST"
  path="/v2/accounts/{account_id}/payouts"
  sections={sections}
  defaultExpanded={["destination"]}
  onCopyAnchor={(anchor) => console.log(anchor)}
/>`}
      previewScaleClassName="w-[860px] scale-[0.98]"
      previewCaptureScaleClassName="w-[880px] scale-[0.92]"
      previewInnerClassName="bg-[var(--surface-2)] dark:bg-[var(--card)]"
    >
      <ApiReferenceTable
        theme={tableTheme}
        enableAnimations={!isPreview}
        defaultExpanded={["destination"]}
        maxHeight={isPreview ? 335 : 560}
      />
    </SimpleComponentDemoPage>
  );
}
