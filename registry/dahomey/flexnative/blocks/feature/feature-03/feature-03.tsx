/**
 * Fonctionnalités à colonne fixe, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Balancer from "../../../kit/balancer"

const items = [
  {
    title: 'Block Library',
    description:
      'Browse hundreds of production-ready blocks across every category, filtered by preset, type, and layout.',
    image:
      '/demo-media/photos/kente-bandes.webp',
    imageAlt: 'Woven cloths side by side',
  },
  {
    title: 'Presets & Theming',
    description:
      'Switch presets and design tokens to match your brand, and preview every block across breakpoints and color modes.',
    image:
      '/demo-media/photos/kente-tafi.webp',
    imageAlt: 'Rows of woven cloth',
  },
  {
    title: 'Code Export',
    description:
      "Copy production-ready code or install it via the CLI, typed and documented so it's ready to ship today.",
    image:
      '/demo-media/photos/kente-metier.webp',
    imageAlt: 'Shuttles on a loom',
  },
]

export function Feature03() {
  return (
    <section className="bg-background w-full">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-16">
          <div className="flex flex-col gap-4 md:sticky md:top-24 md:self-start">
            <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
              <Balancer>Three surfaces, one connected workflow.</Balancer>
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              <Balancer>
                Lagune brings block browsing, theming, and code export into
                a single environment, built around how teams actually ship UI.
              </Balancer>
            </p>
          </div>

          <div className="flex flex-col gap-16 sm:gap-24">
            {items.map((item) => (
              <div key={item.title} className="flex flex-col gap-4">
                <h3 className="text-foreground text-xl font-semibold tracking-tight sm:text-2xl">
                  <Balancer>{item.title}</Balancer>
                </h3>
                <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
                  <Balancer>{item.description}</Balancer>
                </p>
                <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl shadow-none outline outline-foreground/10">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
