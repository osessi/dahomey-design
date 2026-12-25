/**
 * Photo à repères de composition, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Balancer from "../../../kit/balancer"

const guides = ['left-1/2 top-[14%]', 'left-1/2 top-1/2', 'left-1/2 top-[86%]']

export function Content16() {
  return (
    <section className="bg-background w-full">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-20 sm:py-28 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-10">
        <div className="order-1 flex flex-col gap-4 lg:order-3 lg:col-span-3">
          <p className="text-muted-foreground text-sm">Spatial design</p>
          <h2 className="text-foreground text-2xl font-normal tracking-tight sm:text-3xl">
            <Balancer>
              Every room was drawn to lead the eye from one space to the next.
            </Balancer>
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
            Clear sightlines and generous gaps between pieces let people move
            through the house without being told where to go.
          </p>
        </div>

        <div className="relative order-2 aspect-square w-full overflow-hidden outline outline-foreground/10 lg:col-span-6">
          <img
            src="/demo-media/photos/ouidah-tata.webp"
            alt="Round house with a thatched roof"
            decoding="async"
            className="size-full object-cover grayscale"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <span className="absolute inset-0 m-auto aspect-square h-full rounded-full border border-white/70" />
            <span className="absolute inset-y-0 left-1/2 w-px bg-white/70" />
            <span className="absolute inset-x-0 top-1/2 h-px bg-white/70" />
            {guides.map((position) => (
              <span
                key={position}
                className={`absolute size-2 -translate-x-1/2 -translate-y-1/2 bg-white ${position}`}
              />
            ))}
          </div>
        </div>

        <div className="relative order-3 aspect-[4/5] w-2/3 self-start overflow-hidden outline outline-foreground/10 sm:w-1/2 lg:order-1 lg:col-span-3 lg:w-full lg:self-end">
          <img
            src="/demo-media/photos/ouidah-boutique.webp"
            alt="Printed fabrics and an armchair"
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
