"use client";

/**
 * Password Strength demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import { PasswordStrength, type PasswordScore } from "@/registry/dahomey/mangacn/signature/password-strength"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

function OwnScore() {
  const [score, setScore] = useState<PasswordScore>(2)
  return (
    <div className="grid w-80 max-w-full justify-items-center gap-4">
      <PasswordStrength score={score} className="w-full" />
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          variant="outline"
          className="min-h-11 sm:min-h-8"
          disabled={score === 0}
          onClick={() => setScore((s) => Math.max(0, s - 1) as PasswordScore)}
        >
          Weaker
        </Button>
        <Button className="min-h-11 sm:min-h-8" disabled={score === 4} onClick={() => setScore((s) => Math.min(4, s + 1) as PasswordScore)}>
          Stronger
        </Button>
      </div>
    </div>
  )
}


export default OwnScore
