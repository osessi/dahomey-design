"use client"

/**
 * Language Switcher, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react"
import {
  type LanguageOption,
  LanguageSwitcher,
} from "../ui/language-switcher"

const plain: LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
  { code: "fr", label: "Français" },
]

const flags: LanguageOption[] = [
  { code: "en", label: "English", flag: <span aria-hidden="true">🇬🇧</span> },
  { code: "de", label: "Deutsch", flag: <span aria-hidden="true">🇩🇪</span> },
  { code: "fr", label: "Français", flag: <span aria-hidden="true">🇫🇷</span> },
  { code: "es", label: "Español", flag: <span aria-hidden="true">🇪🇸</span> },
]

// Links with href work without JavaScript (and open in a new tab)
const links: LanguageOption[] = plain.map((language) => ({
  ...language,
  href: `#lang-${language.code}`,
}))

export function LanguageSwitcherDemo({
  variant = "button",
  languages = plain,
  showLabel,
  useLinks = false,
  label = "Language",
}: {
  variant?: "button" | "select"
  languages?: "plain" | "flags" | LanguageOption[]
  showLabel?: boolean
  useLinks?: boolean
  label?: string
}) {
  const list =
    languages === "flags" ? flags : languages === "plain" ? plain : languages
  const [value, setValue] = useState("en")
  return (
    <div className={variant === "select" ? "w-56" : undefined}>
      <LanguageSwitcher
        languages={useLinks ? links : list}
        value={value}
        onValueChange={setValue}
        variant={variant}
        showLabel={showLabel}
        labels={{ language: label }}
      />
    </div>
  )
}

// Links only, no onValueChange: the browser does the switch
export function LanguageSwitcherLinksDemo({ label = "Language" }) {
  return (
    <LanguageSwitcher
      languages={links}
      value="en"
      labels={{ language: label }}
      showLabel
    />
  )
}
