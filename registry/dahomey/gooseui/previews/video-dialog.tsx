"use client"

/**
 * Video Dialog, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useLocale } from "./kit/locale"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { customToast } from "./kit/toast"
import { VideoDialog } from "../ui/video-dialog"

const SRC = "/demo-media/video/ganvie.mp4"
const POSTER = "/demo-media/video/ganvie-poster.webp"

const en = {
  title: "Lake Nokoué",
  labels: { play: "Play the video", close: "Close video" },
  heroTitle: "A morning in Ganvié",
  heroText:
    "Thirteen seconds of the lake village. Click the preview to open the player.",
  opened: "Video opened",
  closed: "Video closed",
}

const content: Dict<typeof en> = {
  en,
  
}

function useT() {
  return content[useLocale() as Locale]
}

export function VideoDialogDemo() {
  const t = useT()
  return (
    <div className="w-full max-w-xl px-4">
      <VideoDialog
        src={SRC}
        poster={POSTER}
        title={t.title}
        labels={t.labels}
      />
    </div>
  )
}

export function VideoDialogHeroDemo() {
  const t = useT()
  return (
    <div className="grid w-full max-w-3xl items-center gap-6 px-4 sm:grid-cols-2">
      <div className="space-y-2">
        <h3 className="font-semibold text-2xl tracking-tight">{t.heroTitle}</h3>
        <p className="text-muted-foreground">{t.heroText}</p>
      </div>
      <VideoDialog
        src={SRC}
        poster={POSTER}
        title={t.title}
        labels={t.labels}
        className="aspect-[4/3] rounded-xl"
      />
    </div>
  )
}

export function VideoDialogEventsDemo() {
  const t = useT()
  return (
    <div className="w-full max-w-xs px-4">
      <VideoDialog
        src={SRC}
        poster={POSTER}
        title={t.title}
        labels={t.labels}
        restartOnOpen
        onOpenChange={(open) => customToast.success(open ? t.opened : t.closed)}
      />
    </div>
  )
}
