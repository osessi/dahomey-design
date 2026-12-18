'use client';

/**
 * Layered Progressive Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import LayeredProgressiveDisclosure from "@/registry/dahomey/watermelon/layered-progressive-disclosure";

function LayeredProgressiveDisclosureDemo() {
  return (
    <div className="flex items-center justify-center p-10 transition-colors duration-300">
      <LayeredProgressiveDisclosure
        title="Configuration"
        configOptions={[
          { label: 'Width', value: '300' },
          { label: 'Height', value: '300' },
        ]}
        primaryFeatureName="Transition"
        secondaryFeatureName="Visual Changes"
        asymmetricOptionsName="Asymmetric"
        tabs={['Insertion', 'Removal']}
        onAddProperty={() => console.log('Add Property Clicked')}
        onFeatureToggle={(active) => console.log('Feature active:', active)}
        onAsymmetricToggle={(active) =>
          console.log('Asymmetric active:', active)
        }
        onTabChange={(tab) => console.log('Tab changed:', tab)}
      />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="layered-progressive-disclosure">
      <LayeredProgressiveDisclosureDemo />
    </ScopedLayoutGroup>
  );
}
