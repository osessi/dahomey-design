/**
 * Produits autour d'une pièce vedette, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Balancer from "../../../kit/balancer"

import { Badge } from '@/components/dahomey/badge'
import { cn } from '@/lib/utils'

const products = [
  {
    name: 'Everyday Smartwatch',
    price: '$ 189.00 USD',
    tag: 'Wearables',
    image:
      '/demo-media/produits/watch.webp',
    alt: 'Smartwatch',
  },
  {
    name: 'Portable Speaker',
    price: '$ 149.00 USD',
    tag: 'Audio',
    image:
      '/demo-media/produits/speaker.webp',
    alt: 'Portable speaker',
    featured: true,
  },
  {
    name: 'Instant Film Camera',
    price: '$ 119.00 USD',
    tag: 'Photo',
    image:
      '/demo-media/produits/camera.webp',
    alt: 'Film camera',
  },
  {
    name: 'Over-Ear Headphones',
    price: '$ 229.00 USD',
    tag: 'Audio',
    image:
      '/demo-media/produits/headphones.webp',
    alt: 'Headphones',
  },
  {
    name: 'Studio Microphone',
    price: '$ 59.00 USD',
    tag: 'Audio',
    image:
      '/demo-media/produits/microphone.webp',
    alt: 'Studio microphone',
  },
]

export function BentoGrids03() {
  return (
    <section className="bg-background w-full">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-20 sm:gap-12 sm:py-28">
        <h2 className="text-foreground text-3xl font-medium tracking-tight sm:text-4xl">
          <Balancer>New this season</Balancer>
        </h2>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <a
              key={product.name}
              href="#"
              className={cn(
                'group focus-visible:ring-ring/50 flex flex-col gap-4 rounded-xl outline-none focus-visible:ring-3',
                product.featured && 'sm:col-span-2 lg:col-span-1 lg:row-span-2',
              )}
            >
              <div
                className={cn(
                  'bg-muted relative aspect-square overflow-hidden rounded-xl outline outline-foreground/5',
                  product.featured && 'lg:aspect-auto lg:flex-1',
                )}
              >
                <img
                  src={product.image}
                  alt={product.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover grayscale transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <Badge
                  variant="outline"
                  className="bg-background text-muted-foreground absolute right-4 bottom-4 h-8 rounded-lg border-transparent px-3 text-sm font-normal"
                >
                  {product.tag}
                </Badge>
              </div>

              <div
                className={cn(
                  'flex flex-col gap-1',
                  product.featured && 'lg:items-center lg:text-center',
                )}
              >
                <p className="text-muted-foreground text-sm tabular-nums">
                  {product.price}
                </p>
                <h3 className="text-foreground text-lg font-medium">
                  {product.name}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
