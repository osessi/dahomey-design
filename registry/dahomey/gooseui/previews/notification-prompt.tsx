"use client"

/**
 * Notification Prompt, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RotateCcw } from "lucide-react"
import { useLocale } from "./kit/locale"
import * as React from "react"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { customToast } from "./kit/toast"
import { useNotificationPermission } from "../hooks/use-notification-permission"
import { Button } from "../ui/button"
import { NotificationPrompt } from "../ui/notification-prompt"

const en = {
  labels: {
    title: "Turn on notifications",
    description: "We will tell you when something needs your attention.",
    enable: "Allow",
    dismiss: "Not now",
    deniedTitle: "Notifications are blocked",
    deniedDescription:
      "Allow them in your browser's site settings, then reload the page.",
    deniedDismiss: "Got it",
    close: "Close",
  },
  showAgain: "Show again",
  permission: "Browser permission",
  testTitle: "Atlantique Fret",
  testBody: "Notifications are on. This is a test message.",
  granted: "Permission granted",
  denied: "The browser blocked notifications",
  dismissed: "Dismissed. A real app stays quiet for 7 days",
  testFailed: "Permission granted, but this browser cannot show a test message",
}

const content: Dict<typeof en> = {
  en,
  
}

function useReplay() {
  const [key, setKey] = React.useState(0)
  return { key, replay: () => setKey((value) => value + 1) }
}

function ReplayButton({
  onClick,
  children,
}: {
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick}>
      <RotateCcw />
      {children}
    </Button>
  )
}

export function NotificationPromptDemo() {
  const t = content[useLocale() as Locale]
  const { key, replay } = useReplay()
  const { permission } = useNotificationPermission()

  const granted = () => {
    customToast.success(t.granted)
    try {
      new Notification(t.testTitle, { body: t.testBody })
    } catch {
      customToast.info(t.testFailed)
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <div className="flex min-h-[148px] w-full items-center justify-center">
        <NotificationPrompt
          key={key}
          forceShow="default"
          delay={0}
          labels={t.labels}
          onGranted={granted}
          onDenied={() => customToast.error(t.denied)}
          onDismiss={() => customToast.info(t.dismissed)}
        />
      </div>
      <ReplayButton onClick={replay}>{t.showAgain}</ReplayButton>
      <p className="text-xs text-muted-foreground">
        {t.permission}:{" "}
        <code className="font-mono text-foreground">{permission}</code>
      </p>
    </div>
  )
}

export function NotificationPromptDeniedDemo() {
  const t = content[useLocale() as Locale]
  const { key, replay } = useReplay()
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <div className="flex min-h-[132px] w-full items-center justify-center">
        <NotificationPrompt
          key={key}
          forceShow="denied"
          whenDenied="hint"
          delay={0}
          labels={t.labels}
        />
      </div>
      <ReplayButton onClick={replay}>{t.showAgain}</ReplayButton>
    </div>
  )
}

export function NotificationPromptCompactDemo() {
  const t = content[useLocale() as Locale]
  const { key, replay } = useReplay()
  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <div className="flex min-h-[76px] w-full items-center justify-center">
        <NotificationPrompt
          key={key}
          compact
          forceShow="default"
          delay={0}
          labels={t.labels}
          onGranted={() => customToast.success(t.granted)}
          onDenied={() => customToast.error(t.denied)}
        />
      </div>
      <ReplayButton onClick={replay}>{t.showAgain}</ReplayButton>
    </div>
  )
}
