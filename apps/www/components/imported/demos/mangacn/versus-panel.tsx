"use client";

/**
 * Versus Panel demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VersusPanel, VersusSide } from "@/registry/dahomey/mangacn/signature/versus-panel"
import { Button } from "@/registry/dahomey/mangacn/ui/button"

function Preview() {
  return (
    <div className="flex w-full justify-center">
      <VersusPanel role="group" aria-label="Compare plans" className="w-full max-w-xl">
        <VersusSide aria-labelledby="versus-free">
          <h3 id="versus-free" className="font-letter text-3xl uppercase">
            Free
          </h3>
          <p className="mt-1 font-sfx text-4xl">$0</p>
          <p className="mt-2 text-sm">Three chapters a week, on any device.</p>
          <Button variant="outline" fullWidth className="mt-4 min-h-11 sm:min-h-8">
            Start free
          </Button>
        </VersusSide>
        <VersusSide highlight aria-labelledby="versus-pro">
          <h3 id="versus-pro" className="font-letter text-3xl uppercase">
            Pro
          </h3>
          <p className="mt-1 font-sfx text-4xl">$9</p>
          <p className="mt-2 text-sm">Every chapter the day it drops, and offline reading.</p>
          <Button variant="outline" fullWidth className="mt-4 min-h-11 sm:min-h-8">
            Go Pro
          </Button>
        </VersusSide>
      </VersusPanel>
    </div>
  )
}


export default Preview
