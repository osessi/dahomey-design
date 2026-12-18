'use client';

/**
 * Quick Paste (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuickPaste, type PasteData } from "@/registry/dahomey/watermelon/quick-paste";

function QuickPasteDemo() {
  const mockUsers: Record<string, PasteData> = {
    'hey@alex.com': {
      name: 'Alex Costa',
      image: '/demo-media/render-controller.webp',
    },
    'sarah@smith.com': {
      name: 'Sarah Smith',
      image: '/demo-media/render-orb.webp',
    },
  };

  const handlePasteAction = (value: string): PasteData | null => {
    const trimmed = value.trim();

    // Check if we have a direct match in our mocked "database"
    if (trimmed && mockUsers[trimmed.toLowerCase()]) {
      return mockUsers[trimmed.toLowerCase()];
    }

    // If they typed something else, dynamically create an avatar (reusable functionality)
    if (trimmed) {
      const generatedName = trimmed.split('@')[0] || trimmed;
      const capitalized =
        generatedName.charAt(0).toUpperCase() + generatedName.slice(1);
      return {
        name: capitalized,
        image: `/demo-media/render-laptop.webp`,
      };
    }

    // If completely empty but they clicked Paste, fallback to a mocked paste event
    return {
      name: 'Alex Costa',
      image: '/demo-media/render-controller.webp',
    };
  };

  const handleContinue = (data: PasteData) => {
    console.log('Payload:', data);
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center bg-transparent">
      <QuickPaste
        onPaste={handlePasteAction}
        onClear={() => console.log('Cleared input')}
        onContinue={handleContinue}
        placeholder="Email Address"
        submitText="Paste"
      />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="quick-paste">
      <QuickPasteDemo />
    </ScopedLayoutGroup>
  );
}
