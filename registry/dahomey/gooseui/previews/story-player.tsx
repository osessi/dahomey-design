"use client"

/**
 * Story Player, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useLocale } from "./kit/locale"
import * as React from "react"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { Button } from "../ui/button"
import {
  StoryPlayer,
  type StoryPlayerHandle,
  type StoryPlayerLabels,
  type StoryPlayerSlide,
  type StoryPlayerTransition,
} from "../ui/story-player"

const en = {
  author: "Nadia Houngbo",
  meta: "2h",
  slides: [
    ["First light", "Morning over Lake Nokoué"],
    ["Through the mangrove", "Narrow channels between the trees"],
    ["Ganvié", "Thirteen seconds of a real video"],
    ["By canoe", "From one stilt house to the next"],
    ["Last stop: the beach", "Cotonou at the end of the day"],
  ],
  shortSlides: [
    ["Ganvié", "A video slide takes its length from the file"],
    ["By canoe", "A photo slide lasts 3 seconds here"],
  ],
  transitions: { fade: "Fade", slide: "Slide", blur: "Blur" },
  previous: "Previous",
  next: "Next",
  play: "Play",
  pause: "Pause",
  goToLast: "Go to last",
  current: "Slide",
  ended: "The story ended",
  labels: {},
}

const content: Dict<typeof en> = {
  en,
  
}

const base = "/demo-media/photos"
const media: Pick<StoryPlayerSlide, "src" | "type" | "poster">[] = [
  { src: `${base}/ganvie-lac.webp` },
  { src: `${base}/ganvie-mangrove.webp` },
  {
    src: "/demo-media/video/ganvie.mp4",
    poster: "/demo-media/video/ganvie-poster.webp",
  },
  { src: `${base}/ganvie-pirogue.webp` },
  { src: `${base}/cotonou-plage.webp` },
]

function useStory() {
  const t = content[useLocale() as Locale]
  const slides = React.useMemo<StoryPlayerSlide[]>(
    () =>
      media.map((item, i) => ({
        ...item,
        title: t.slides[i][0],
        subtitle: t.slides[i][1],
        alt: t.slides[i][0],
      })),
    [t],
  )
  return { t, slides }
}

const avatar = "/demo-media/avatars/bot-android.webp"

export function StoryPlayerPreviewDemo() {
  const { t, slides } = useStory()
  return (
    <StoryPlayer
      slides={slides}
      author={t.author}
      avatar={avatar}
      meta={t.meta}
      labels={t.labels}
    />
  )
}

export function StoryPlayerVideoDemo() {
  const { t } = useStory()
  const slides: StoryPlayerSlide[] = [
    {
      src: "/demo-media/video/ganvie.mp4",
      poster: "/demo-media/video/ganvie-poster.webp",
      title: t.shortSlides[0][0],
      subtitle: t.shortSlides[0][1],
    },
    {
      src: `${base}/ganvie-pirogue.webp`,
      duration: 3000,
      title: t.shortSlides[1][0],
      subtitle: t.shortSlides[1][1],
      alt: t.shortSlides[1][0],
    },
  ]
  return (
    <StoryPlayer
      slides={slides}
      author={t.author}
      avatar={avatar}
      meta={t.meta}
      labels={t.labels}
    />
  )
}

export function StoryPlayerTransitionsDemo() {
  const { t, slides } = useStory()
  const photos = slides.filter((slide) => !slide.src.endsWith(".mp4"))
  const transitions = Object.keys(t.transitions) as StoryPlayerTransition[]
  return (
    <div className="flex flex-wrap justify-center gap-6 px-4">
      {transitions.map((transition) => (
        <div key={transition} className="w-44 space-y-2">
          <p className="text-center text-sm font-medium">
            {t.transitions[transition]}
          </p>
          <StoryPlayer
            slides={photos}
            author={t.author}
            avatar={avatar}
            transition={transition}
            duration={3000}
            labels={t.labels}
            className="w-full"
          />
        </div>
      ))}
    </div>
  )
}

export function StoryPlayerControlledDemo() {
  const { t, slides } = useStory()
  const ref = React.useRef<StoryPlayerHandle>(null)
  const [index, setIndex] = React.useState(0)
  const [ended, setEnded] = React.useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 px-4">
      <StoryPlayer
        ref={ref}
        slides={slides}
        author={t.author}
        avatar={avatar}
        meta={t.meta}
        autoplay={false}
        loop={false}
        labels={t.labels}
        onChange={(next) => {
          setIndex(next)
          setEnded(false)
        }}
        onEnd={() => setEnded(true)}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" size="sm" onClick={() => ref.current?.prev()}>
          {t.previous}
        </Button>
        <Button size="sm" onClick={() => ref.current?.play()}>
          {t.play}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => ref.current?.pause()}
        >
          {t.pause}
        </Button>
        <Button variant="outline" size="sm" onClick={() => ref.current?.next()}>
          {t.next}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => ref.current?.goTo(slides.length - 1)}
        >
          {t.goToLast}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {ended ? t.ended : `${t.current} ${index + 1} / ${slides.length}`}
      </p>
    </div>
  )
}
