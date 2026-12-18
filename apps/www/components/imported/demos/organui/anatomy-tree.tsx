"use client"

/**
 * Anatomy tree demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { anatomyExampleData as data } from "./kit-examples"
import { AnatomyTree } from "@/registry/dahomey/organui/anatomy-tree/anatomy-tree"

export function Example() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [visibility, setVisibility] = useState<Record<string, boolean>>({})
  return (
    <AnatomyTree
      data={data}
      selectedId={selectedId}
      onSelectionChange={setSelectedId}
      visibility={visibility}
      onVisibilityChange={setVisibility}
      className="w-[420px] max-w-full"
      defaultExpandedIds={["heart", "left", "right"]}
    />
  )
}

export default Example;
