"use client";

/**
 * Textarea demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Textarea } from "@/registry/dahomey/neobrutal/textarea";

export default function TextareaDemo() {
  return (
    <div className="grid w-full max-w-md gap-2">
      <label htmlFor="release-notes" className="text-sm font-bold leading-none select-none">
        Release notes
      </label>
      <Textarea
        id="release-notes"
        name="releaseNotes"
        rows={4}
        maxLength={280}
        placeholder="Summarize what changed in this release."
        aria-describedby="release-notes-help"
      />
      <p id="release-notes-help" className="text-sm text-foreground/70">
        Keep the summary concise and describe user-visible changes.
      </p>
    </div>
  );
}
