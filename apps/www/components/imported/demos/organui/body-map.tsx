"use client"

/**
 * Body map demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { BodyMap } from "@/registry/dahomey/organui/body-map/body-map"

export function Example() {
  const [value, setValue] = useState<string[]>(["right-knee"])
  return (
    <BodyMap
      value={value}
      onValueChange={setValue}
      label="Where does it hurt?"
    />
  )
}

export default Example;
