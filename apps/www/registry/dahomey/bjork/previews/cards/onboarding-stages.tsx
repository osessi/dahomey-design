"use client";

/**
 * Onboarding stages, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OnboardingStages } from "../../cards/onboarding-stages";
import { SimpleComponentDemoPage } from "../demo-shell";
import { getGalleryItem } from "../demo-shell";

export default function Page() {
  const item = getGalleryItem("onboarding-stages");

  return (
    <SimpleComponentDemoPage
      item={item}
      description="A progress card for onboarding, launch checklists, and account setup flows. The component supports theme presets, size variants, motion timing, and button callbacks without requiring a separate wrapper."
      dependencies={["motion/react", "lucide-react", "clsx"]}
      usageCode={`import { OnboardingStages } from "../../cards/onboarding-stages";

export function Demo() {
  return (
    <OnboardingStages
      theme="orange"
      variant="expanded"
      percentage={65}
      buttonText="Continue Setup"
      onButtonClick={() => console.log("continue")}
    />
  );
}`}
      previewScaleClassName="w-[620px] scale-[0.66]"
    >
      <div className="flex w-full max-w-xl flex-col items-center">
        <OnboardingStages
          onButtonClick={() => console.log("Continue setup clicked")}
          className="w-full max-w-md"
          theme="orange"
          variant="expanded"
          title="ONBOARDING"
          percentage={65}
          buttonText="Continue Setup"
          animationDuration={1500}
          staggerDelay={0.1}
          rounded="xl"
          showPercentage
          enableAnimations
        />
      </div>
    </SimpleComponentDemoPage>
  );
}
