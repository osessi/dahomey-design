"use client"

/**
 * Video Synced Steps, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useLocale } from "./kit/locale"
import * as React from "react"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { VideoSyncedSteps } from "../ui/video-synced-steps"

const STARTS = [0, 4.2, 8.4]

function useMedia() {
  return {
    src: "/demo-media/video/ganvie.mp4",
    poster: "/demo-media/video/ganvie-poster.webp",
  }
}

const en = {
  steps: [
    ["The lake village", "Ganvié stands on stilts in Lake Nokoué."],
    ["By canoe", "People get around by boat, from one house to the next."],
    ["The floating market", "It opens early in the morning."],
  ],
  labels: { play: "Play video", pause: "Pause video", steps: "Steps" },
  current: "Current step",
  paused: "Starts paused. Press play or pick a step.",
}

const content: Dict<typeof en> = {
  en,
  
}

function useT() {
  return content[useLocale() as Locale]
}

function useSteps(withDescription = true) {
  const t = useT()
  return React.useMemo(
    () =>
      t.steps.map(([title, description], index) => ({
        title,
        description: withDescription ? description : undefined,
        start: STARTS[index],
      })),
    [t, withDescription],
  )
}

export function VideoSyncedStepsDemo() {
  const t = useT()
  const { src, poster } = useMedia()
  const steps = useSteps()
  return (
    <div className="w-full max-w-3xl px-4">
      <VideoSyncedSteps
        src={src}
        poster={poster}
        steps={steps}
        labels={t.labels}
      />
    </div>
  )
}

export function VideoSyncedStepsStackDemo() {
  const t = useT()
  const { src, poster } = useMedia()
  const steps = useSteps(false)
  return (
    <div className="w-full max-w-sm px-4">
      <VideoSyncedSteps
        src={src}
        poster={poster}
        steps={steps}
        layout="stack"
        labels={t.labels}
      />
    </div>
  )
}

export function VideoSyncedStepsControlledDemo() {
  const t = useT()
  const { src, poster } = useMedia()
  const steps = useSteps(false)
  const [index, setIndex] = React.useState(0)
  return (
    <div className="w-full max-w-3xl space-y-3 px-4">
      <p className="text-muted-foreground text-sm">{t.paused}</p>
      <VideoSyncedSteps
        src={src}
        poster={poster}
        steps={steps}
        autoPlay={false}
        onStepChange={setIndex}
        labels={t.labels}
      />
      <p className="text-sm" aria-live="polite">
        {t.current}: <span className="font-medium">{index + 1}</span>
      </p>
    </div>
  )
}
