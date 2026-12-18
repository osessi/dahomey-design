"use client";

/**
 * Morphing Sidebar Controls (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import MorphingSidebarControls from "@/registry/dahomey/watermelon/morphing-sidebar-controls";

function MorphingSidebarControlsDemo() {
  return (
    <div className="relative flex max-h-screen items-center justify-center p-10">
      <MorphingSidebarControls
        title="Configuration"
        configOptions={[
          { label: 'Width', value: '300' },
          { label: 'Height', value: '300' },
        ]}
        primaryFeatureName="Transition"
        secondaryFeatureName="Visual Changes"
        asymmetricOptionsName="Asymmetric"
        sliderConfigs={[
          {
            name: 'Scale',
            insertion: ['0.8', '1'],
            removal: ['1', '0.8'],
          },
          {
            name: 'Opacity',
            insertion: ['0', '1'],
            removal: ['1', '0'],
          },
        ]}
        tabs={['Insertion', 'Removal']}
        onAddProperty={() => console.log('Add Property Clicked')}
        onFeatureToggle={(active) => console.log('Feature active:', active)}
        onAsymmetricToggle={(active) =>
          console.log('Asymmetric active:', active)
        }
        onTabChange={(tab) => console.log('Tab changed:', tab)}
        onEaseChange={(ease) => console.log('Ease changed:', ease)}
      />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="morphing-sidebar-controls">
      <MorphingSidebarControlsDemo />
    </ScopedLayoutGroup>
  );
}
