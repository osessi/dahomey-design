"use client"

/**
 * Search Panel, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Moon } from "lucide-react"
import { useLocale } from "./kit/locale"
import { useState } from "react"
import type { Dict } from "./kit/locale"
import type { Locale } from "./kit/locale"
import { customToast } from "./kit/toast"
import {
  SearchPanel,
  SearchPanelCommands,
  type SearchResult,
} from "../ui/search-panel"

const ITEMS = ["Button", "Carousel", "Morphing Dialog", "Tabs", "Search Panel"]

const en = {
  trigger: "Search",
  placeholder: "Search docs, components, hooks...",
  popular: "Popular",
  theme: "Switch theme",
  selected: "Selected",
}
const content: Dict<typeof en> = {
  en,
  
}

/** The trigger morphs into the palette; hotkey is off so it does not fight the site search */
export function SearchPanelMorphDemo() {
  const t = content[useLocale() as Locale]
  const [query, setQuery] = useState("")
  const all: SearchResult[] = ITEMS.map((title) => ({ id: title, title }))
  const results = query
    ? all.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))
    : []

  return (
    <div className="flex min-h-40 items-center justify-center">
      <SearchPanel
        variant="command"
        morph
        hotkey={false}
        triggerLabel={t.trigger}
        triggerHint={false}
        placeholder={t.placeholder}
        onQueryChange={setQuery}
      >
        <SearchPanelCommands
          results={results}
          defaultResults={[{ id: "popular", label: t.popular, items: all }]}
          commands={[
            {
              id: "theme",
              title: t.theme,
              icon: <Moon className="size-4" />,
              action: () => customToast.success(t.theme),
            },
          ]}
          onSelect={(result) =>
            customToast.success(`${t.selected}: ${result.title}`)
          }
        />
      </SearchPanel>
    </div>
  )
}
