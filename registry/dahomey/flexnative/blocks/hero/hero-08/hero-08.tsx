/**
 * Héros partagé avec deux cartes photo, from flexnative (https://ui.flexnative.com/blocks).
 * Copyright (c) 2026 Felipe Menezes. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Balancer from "../../../kit/balancer"

import { Avatar, AvatarFallback, AvatarImage } from '@/components/dahomey/avatar'
import { Button } from '@/components/dahomey/button'

const avatars = [
  {
    src: '/demo-media/avatars/bot-monitor.webp',
    fallback: 'MS',
  },
  {
    src: '/demo-media/avatars/bot-capsule.webp',
    fallback: 'RA',
  },
  {
    src: '/demo-media/avatars/bot-android.webp',
    fallback: 'LW',
  },
]

const courses = [
  {
    title: 'Design Fundamentals',
    subtitle: 'Starting at $ 29 per month',
    image:
      '/demo-media/photos/kente-motifs.webp',
    imageAlt: 'Woven cloth in blue and yellow',
  },
  {
    title: 'Advanced Motion',
    subtitle: 'Starting at $ 29 per month',
    image:
      '/demo-media/photos/kente-palmier.webp',
    imageAlt: 'Woven cloth with palm motif',
  },
]

export function Hero08() {
  return (
    <section className="bg-background relative isolate w-full overflow-hidden">
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-12 px-6 py-20 sm:gap-16 sm:py-28">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-2 lg:gap-16">
          <h1 className="text-foreground text-3xl font-normal tracking-tight text-balance sm:text-4xl md:text-5xl">
            <Balancer>Learn the craft behind every great design</Balancer>
          </h1>
          <div className="flex flex-col items-start gap-5">
            <p className="text-muted-foreground max-w-sm text-sm sm:text-base">
              <Balancer>
                Hands-on courses taught by working designers, built to fit
                around your schedule.
              </Balancer>
            </p>
            <div className="flex flex-col items-start gap-3">
              <p className="text-foreground text-sm font-semibold">
                Join 40,000+ Makers Learning With Us
              </p>
              <div className="flex -space-x-2.5">
                {avatars.map((avatar) => (
                  <Avatar
                    key={avatar.src}
                    className="ring-background size-9 ring-2"
                  >
                    <AvatarImage src={avatar.src} alt="" />
                    <AvatarFallback className="text-xs">
                      {avatar.fallback}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
          {courses.map((course) => (
            <div
              key={course.title}
              className="relative isolate aspect-16/10 w-full overflow-hidden rounded-md outline outline-foreground/10"
            >
              <img
                src={course.image}
                alt={course.imageAlt}
                decoding="async"
                className="absolute inset-0 -z-10 size-full object-cover grayscale"
              />
              <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-linear-to-br from-black/75 via-black/50 to-black/25"
              />
              <div className="flex h-full flex-col items-start p-6 sm:p-8">
                <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  <Balancer>{course.title}</Balancer>
                </h3>
                <p className="mt-1 text-sm text-white/90">{course.subtitle}</p>
                <Button
                  variant="soft"
                  className="mt-4 w-fit rounded-full border-transparent bg-white px-4 text-black hover:bg-white/90"
                  nativeButton={false}
                  render={<a href="#" />}
                >
                  Get Started
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
