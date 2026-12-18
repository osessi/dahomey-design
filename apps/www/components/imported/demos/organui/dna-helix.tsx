"use client"

/**
 * DNA helix demo, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DnaHelix } from "@/registry/dahomey/organui/dna-helix/dna-helix"

export function Example() {
  return (
    <DnaHelix
      sequence="ATGCGTACCTGAGCTTAACGGATC"
      controls={false}
      strands={false}
    />
  )
}

export default Example;
