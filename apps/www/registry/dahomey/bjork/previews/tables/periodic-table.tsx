"use client";

/**
 * Periodic table, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode, usePreviewSearchParam } from "../../use-preview-mode";
import { SimpleComponentDemoPage } from "../demo-shell";
import { PeriodicTable, type ChemicalElement } from "../../tables/periodic-table";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("periodic-table");

export default function PeriodicTableDemo() {
  const isPreview = usePreviewMode();
  const previewTheme = usePreviewSearchParam("theme");
  const tableTheme = previewTheme === "light" || previewTheme === "dark" ? previewTheme : "auto";

  const handleElementSelect = (element: ChemicalElement) => {
    console.log("Selected element:", element.symbol);
  };

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A full periodic table with spring-physics hover cards that blur in from below each element."
      previewScaleClassName="w-[1090px] scale-[0.62]"
      previewCaptureScaleClassName="w-[1090px] scale-[0.78]"
      previewInnerClassName="bg-[var(--surface-2)] dark:bg-[var(--card)]"
    >
      <PeriodicTable
        onElementSelect={handleElementSelect}
        theme={tableTheme}
        enableAnimations={!isPreview}
      />
    </SimpleComponentDemoPage>
  );
}
