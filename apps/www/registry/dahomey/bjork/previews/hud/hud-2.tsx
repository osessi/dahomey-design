"use client";

/**
 * Overlay 2, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SimpleComponentDemoPage } from "../demo-shell";
import { Overlay2 } from "../../hud/overlay-2";
import { getGalleryItem } from "../demo-shell";

export default function Page() {
  const item = getGalleryItem("hud-2");

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A telemetry overlay for a live line: throughput with a drawn sparkline, four readouts in mono, and a sample and update footer. It sits on the library surface with ember as the only accent."
      dependencies={["motion/react", "clsx"]}
      usageCode={`import { Overlay2 } from "../../hud/overlay-2";

export function Demo() {
  return <Overlay2 />;
}`}
      previewScaleClassName="w-[920px] scale-[0.72]"
      previewCaptureScaleClassName="w-[920px] scale-[1.18]"
      previewInnerClassName="p-0 bg-transparent"
    >
      <Overlay2 className="h-[620px] w-[920px]" compact />
    </SimpleComponentDemoPage>
  );
}
