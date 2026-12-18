"use client";

/**
 * Listbox Sticky Groups demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ShingleCourse } from "@/registry/dahomey/helpmarq/listbox-sticky-groups";

export default function ShingleCourseDemo() {
  const [tz, setTz] = useState("europe-berlin");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / listbox-sticky-groups
      </p>

      <div className="w-full max-w-sm rounded-md border border-border bg-surface-1">
        <div className="border-b border-border px-6 py-5">
          <h2 className="text-sm font-semibold text-foreground">
            Schedule a deploy window
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Scroll the list — passed regions compress into a stacked trail of
            headers at the top, still clickable, still labeled.
          </p>
        </div>

        <div className="px-6 py-6">
          <ShingleCourse label="Timezone" value={tz} onValueChange={setTz} />
        </div>

        <div className="flex items-center justify-between border-t border-border px-6 py-4">
          <p className="font-mono text-xs text-muted-foreground">tz → {tz}</p>
          <button
            type="button"
            className="rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-background transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
          >
            Confirm window
          </button>
        </div>
      </div>

      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Arrow through options, type to jump by name — Home/End/PageUp/PageDown
        behave like a native select. Tab reaches each region header too;
        click one to ease back to the top of that group.
      </p>
    </div>
  );
}
