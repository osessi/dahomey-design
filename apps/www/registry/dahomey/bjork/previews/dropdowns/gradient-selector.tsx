"use client";

/**
 * Gradient selector, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell";
import { GradientSelector, type GradientOption } from "../../dropdowns/gradient-selector";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("gradient-selector");

export default function Page() {
  const handleSelectionChange = (option: GradientOption, index: number) => {
    console.log("Selected:", option.label, "Index:", index);
  };

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A wide gradient selector with animated option states for choosing model durations, themes, or generated looks."
      previewScaleClassName="w-[880px] scale-[0.78]"
    >
      <GradientSelector
        defaultSelected="5m"
        onSelectionChange={handleSelectionChange}
        className="w-full max-w-4xl"
      />
    </SimpleComponentDemoPage>
  );
}
