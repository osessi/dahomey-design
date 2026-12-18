/**
 * stats-bold, from UI Layouts (https://www.ui-layouts.com).
 * Copyright (c) 2024 UI LAYOUT. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from 'react'

export const BoldStats = () => {
  return (
    <section className="bg-surface-1 min-h-screen flex flex-col justify-center">
      <div className="flex flex-col gap-20 py-10 max-w-7xl mx-auto px-5">
        <div className="md:flex justify-between items-center border-b border-border pb-5">
          <div className="flex flex-col md:flex-row items-baseline just gap-4">
            <span className="md:text-8xl text-8xl lg:text-9xl font-medium tracking-tighter text-foreground">
              10B+
            </span>
            <div className="max-w-xs">
              <h3 className="text-xl font-semibold tracking-tight">
                API Calls Monthly
              </h3>
              <p className="text-sm text-muted-foreground text-pretty">
                Serving the world's most demanding applications with zero
                latency.
              </p>
            </div>
          </div>
          <img
            src="/demo-media/render-mouse.webp"
            alt="supportive img"
            className="sm:w-96 w-full h-52 object-fill"
          />
        </div>

        <div className="flex justify-between items-center gap-5">
          <div>
            <p className="md:text-5xl text-4xl font-medium tracking-tighter text-foreground mb-2">
              0.1ms
            </p>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              P99 Latency
            </p>
          </div>
          <div>
            <p className="md:text-5xl text-4xl font-medium tracking-tighter text-foreground mb-2">
              142
            </p>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Global Regions
            </p>
          </div>
          <div>
            <p className="md:text-5xl text-4xl font-medium tracking-tighter text-foreground mb-2">
              24/7
            </p>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Human Support
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
