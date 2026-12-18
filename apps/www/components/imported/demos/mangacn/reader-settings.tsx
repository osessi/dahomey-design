"use client";

/**
 * Reader Settings demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { ReaderSettings, defaultReaderSettings, type ReaderSettingsValue } from "@/registry/dahomey/mangacn/signature/reader-settings"

function Preview() {
  const [value, setValue] = useState<ReaderSettingsValue>(defaultReaderSettings)
  return (
    <div className="mx-auto grid w-full max-w-md gap-4">
      <div className="ink-case p-4">
        <ReaderSettings value={value} onValueChange={setValue} />
      </div>
      <pre className="w-full overflow-x-auto border-ink-fine p-3 font-mono text-sm">{JSON.stringify(value, null, 2)}</pre>
    </div>
  )
}


export default Preview
