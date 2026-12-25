/**
 * Héros plein cadre au nom géant, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Balancer from "../../../kit/balancer"

import { Button } from '@/components/dahomey/button'

export function Hero12() {
  return (
    <section className="bg-background relative isolate flex min-h-[560px] w-full flex-col justify-end overflow-hidden sm:min-h-[600px]">
      <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/demo-media/photos/ganvie-lac.webp"
          alt=""
          decoding="async"
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
      </div>

      <div className="relative z-10 flex w-full flex-col gap-6 px-6 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:py-12">
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="text-4xl font-normal tracking-tight text-white sm:text-5xl md:text-6xl">
              <Balancer>Ganvié Lodge</Balancer>
            </h1>
            <span className="text-xs font-medium tracking-widest text-white/80 uppercase sm:text-sm">
              Est. 2019
            </span>
          </div>
          <p className="max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
            <Balancer>
              A secluded retreat set above the lagoon, with
              floor-to-ceiling windows framing uninterrupted views of the
              lake. Wake to still water, passing pirogues, and nothing on the
              schedule.
            </Balancer>
          </p>
        </div>

        <Button
          variant="soft"
          className="w-fit shrink-0 rounded-full border-transparent bg-white px-4 text-black hover:bg-white/90"
          nativeButton={false}
          render={<a href="#" />}
        >
          Reserve a Stay
        </Button>
      </div>
    </section>
  )
}
