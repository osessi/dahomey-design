"use client";

/**
 * Mode switcher demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ModeSwitcher } from "@/registry/dahomey/hairline/mode-switcher";
import { Zap, Brain, Telescope } from "lucide-react";
import "./_sounds";

import { stub } from "../stub";

const setMode = stub();
const openPricing = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ModeSwitcher
  modes={[
    { value: "fast", label: "Fast", icon: <Zap />, description: "Quick answers for everyday questions." },
    { value: "thinking", label: "Thinking", icon: <Brain />, description: "Takes a moment to reason first." },
    { value: "research", label: "Research", icon: <Telescope />, locked: true },
  ]}
  defaultValue="fast"
  onValueChange={setMode}
  onLockedSelect={openPricing}
  showDescription
/>
    </div>
  );
}
