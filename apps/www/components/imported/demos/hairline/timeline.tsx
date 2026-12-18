"use client";

/**
 * Timeline demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Timeline } from "@/registry/dahomey/hairline/timeline";
import "./_sounds";

import { stub } from "../stub";

const setTasks = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Timeline
  title="Launch"
  tasks={[
    { id: "design", title: "Design", start: "2026-11-19", days: 4 },
    { id: "build", title: "Build", start: "2026-11-23", days: 6, after: ["design"] },
    { id: "launch", title: "Launch", start: "2026-12-03", days: 1, after: ["build"], locked: true },
  ]}
  onTasksChange={setTasks}
/>
    </div>
  );
}
