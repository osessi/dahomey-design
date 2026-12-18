"use client";

/**
 * Coach scheduling, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode } from "../../use-preview-mode";
import { CoachSchedulingCard } from "../../cards/coach-scheduling-card";
import { SimpleComponentDemoPage } from "../demo-shell";
import { getGalleryItem } from "../demo-shell";

export default function CoachSchedulingDemo() {
  const item = getGalleryItem("coach-scheduling");
  const isPreview = usePreviewMode();

  const handleTimeSlotSelect = (day: string, time: string) => {
    console.log(`Selected: ${day} at ${time}`);
  };

  const handleLocationChange = (location: string) => {
    console.log(`Location changed to: ${location}`);
  };

  const handleWeekChange = (direction: "prev" | "next") => {
    console.log(`Week navigation: ${direction}`);
  };

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A booking card for coaching, consultation, or service scheduling flows. Location, week navigation, and time-slot selection are all callback driven so the card can plug into real availability data."
      dependencies={["motion/react", "lucide-react", "clsx"]}
      usageCode={`import { CoachSchedulingCard } from "../../cards/coach-scheduling-card";

export function Demo() {
  return (
    <CoachSchedulingCard
      onTimeSlotSelect={(day, time) => console.log(day, time)}
      onLocationChange={(location) => console.log(location)}
      onWeekChange={(direction) => console.log(direction)}
    />
  );
}`}
      previewScaleClassName="w-[760px] scale-[0.68]"
      fitMinWidth={420}
      previewCaptureScaleClassName="w-[760px] scale-[0.72]"
    >
      <CoachSchedulingCard
        onTimeSlotSelect={handleTimeSlotSelect}
        onLocationChange={handleLocationChange}
        onWeekChange={handleWeekChange}
        enableAnimations={!isPreview}
        visibleDays={isPreview ? 2 : undefined}
      />
    </SimpleComponentDemoPage>
  );
}
