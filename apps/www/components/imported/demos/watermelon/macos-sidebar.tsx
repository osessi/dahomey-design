'use client';

/**
 * macOS Sidebar (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MacOSSidebar } from "@/registry/dahomey/watermelon/macos-sidebar";

const DEMO_ITEMS = ['Canvas 1', 'Canvas 2', 'Canvas 3', 'Canvas 4', 'Canvas 5'];

function MacOSSidebarDemo() {
  return (
    <MacOSSidebar
      items={DEMO_ITEMS}
      className="h-[600px] w-[800px] max-w-full shadow-xl"
    />
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="macos-sidebar">
      <MacOSSidebarDemo />
    </ScopedLayoutGroup>
  );
}
