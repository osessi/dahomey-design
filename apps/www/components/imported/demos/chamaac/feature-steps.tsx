"use client";

/**
 * Feature Steps demo, from Chamaac (https://chamaac.com).
 * Copyright (c) 2026 Amarnath. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import FeatureSteps from "@/registry/dahomey/chamaac/feature-steps/feature-steps"

const features = [
  {
    step: "Step 1",
    title: "Le lac à l'aube",
    content:
      "Les pirogues partent tôt sur le lac Nokoué, entre les filets tendus.",
    image:
      "/demo-media/photos/ganvie-lac.webp",
  },
  {
    step: "Step 2",
    title: "La plage de Cotonou",
    content:
      "Le front de mer, ses barques colorées et le vent de l'Atlantique.",
    image:
      "/demo-media/photos/cotonou-plage.webp",
  },
  {
    step: "Step 3",
    title: "La mangrove",
    content:
      "Des chenaux étroits sous les palétuviers, à l'abri du soleil.",
    image:
      "/demo-media/photos/ganvie-mangrove.webp",
  },
];


function FeatureStepsDemo() {
  return (
    <div className="w-full flex items-center justify-center">
      <FeatureSteps
        features={features}
        autoPlayInterval={6000}
        imageClassName="h-[300px] md:h-auto"
      />
    </div>
  );
}


export default FeatureStepsDemo
