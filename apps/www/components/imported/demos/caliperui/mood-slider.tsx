"use client";

/**
 * Mood slider demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { Badge } from "@/registry/dahomey/caliperui/badge"
import { MoodSlider } from "@/registry/dahomey/caliperui/mood-slider"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function MoodSliderDemo() {
  const [mood, setMood] = useState(3);
  return (
    <Panel title="Quick check-in" context="Drag the slider or use the arrow keys." className="max-w-sm">
      <MoodSlider label="How was your onboarding?" value={mood} onValueChange={setMood} />
      <Badge className="justify-self-center">Saved: {["Awful", "Poor", "Okay", "Good", "Great"][mood]}</Badge>
    </Panel>
  );
}

export default MoodSliderDemo;
