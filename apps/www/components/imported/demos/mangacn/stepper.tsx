"use client";

/**
 * Stepper demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { Button } from "@/registry/dahomey/mangacn/ui/button"
import { Stepper } from "@/registry/dahomey/mangacn/signature/stepper"

const steps = [
  { label: "Account", description: "Pen name and email" },
  { label: "Shelf", description: "Pick three series" },
  { label: "Reading", description: "Order and alerts" },
  { label: "Done" },
]


function Preview() {
  const [current, setCurrent] = useState(1)
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-6">
      <Stepper steps={steps} current={current} className="w-full" />
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" className="min-h-11 sm:min-h-8" onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
          Back
        </Button>
        <Button className="min-h-11 sm:min-h-8" onClick={() => setCurrent((c) => Math.min(steps.length - 1, c + 1))}>
          Next
        </Button>
      </div>
    </div>
  )
}


export default Preview
