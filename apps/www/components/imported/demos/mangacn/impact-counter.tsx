"use client";

/**
 * Impact Counter demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { ImpactCounter } from "@/registry/dahomey/mangacn/signature/impact-counter"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

function Likes() {
  const [likes, setLikes] = useState(128)
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Button variant="shout" className="min-h-11 sm:min-h-8" onClick={() => setLikes((n) => n + 1)}>
        Like
      </Button>
      <ImpactCounter value={likes} label="likes" />
    </div>
  )
}


function Preview() {
  return <Likes />
}


export default Preview
