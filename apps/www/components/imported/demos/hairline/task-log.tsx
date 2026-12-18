"use client";

/**
 * Task log demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TaskLog } from "@/registry/dahomey/hairline/task-log";
import "./_sounds";

import { stub } from "../stub";

const rerun = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<TaskLog
  tasks={[
    { id: "find", title: "Finding project files", doneTitle: "Found project files", status: "done",
      steps: [{ id: "1", text: "Read", file: "page.tsx" }, { id: "2", text: "Scanning", detail: "52 files" }] },
  ]}
  onRerun={rerun}
/>
    </div>
  );
}
