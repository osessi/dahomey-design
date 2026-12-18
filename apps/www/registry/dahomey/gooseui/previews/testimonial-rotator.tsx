/**
 * Testimonial Rotator, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import {
  type Testimonial,
  TestimonialRotator,
} from "../ui/testimonial-rotator"

const en = {
  items: [
    {
      quote:
        "We replaced three internal tools with one dashboard. Onboarding a new teammate now takes an afternoon.",
      author: "Aïcha Bello",
      avatar: "/demo-media/avatars/bot-kinetic.webp",
      role: "Operations lead, Atlantique Fret",
    },
    {
      quote:
        "The API is boring in the best way. It does what the docs say, every single time.",
      author: "Koffi Mensah",
      avatar: "/demo-media/avatars/bot-android.webp",
      role: "Backend engineer, Carnet Lagune",
    },
    {
      quote:
        "Support answered faster than our own team chat. That alone made us stay.",
      author: "Mariam Diallo",
      avatar: "/demo-media/avatars/bot-kinetic.webp",
      role: "Founder, Petite Orbite",
    },
    {
      quote:
        "We shipped the redesign two weeks early and nobody had to work a weekend.",
      author: "Yao Kouassi",
      avatar: "/demo-media/avatars/bot-monitor.webp",
      role: "Product manager, Octet Calme",
    },
  ] satisfies Testimonial[],
  show: (author: string) => `Show testimonial from ${author}`,
  region: "Testimonials",
}

const content: Dict<typeof en> = {
  en,
  
}

// Server components: the rotator needs no JavaScript
function textFor(locale: Locale) {
  return content[locale]
}

export function TestimonialRotatorDemo({ locale }: { locale: Locale }) {
  const t = textFor(locale)
  return (
    <div className="w-full px-6">
      <TestimonialRotator
        items={t.items}
        labels={{ show: t.show, region: t.region }}
      />
    </div>
  )
}

export function TestimonialRotatorHorizontalDemo({
  locale,
}: {
  locale: Locale
}) {
  const t = textFor(locale)
  return (
    <div className="w-full px-6">
      <TestimonialRotator
        items={t.items}
        orientation="horizontal"
        interval={4000}
        labels={{ show: t.show, region: t.region }}
      />
    </div>
  )
}

export function TestimonialRotatorManualDemo({ locale }: { locale: Locale }) {
  const t = textFor(locale)
  return (
    <div className="w-full px-6">
      <TestimonialRotator
        items={t.items.slice(0, 3)}
        autoPlay={false}
        defaultIndex={1}
        labels={{ show: t.show, region: t.region }}
      />
    </div>
  )
}
