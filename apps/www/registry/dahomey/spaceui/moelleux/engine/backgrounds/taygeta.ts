/**
 * Moelleux, from Space UI avatars (https://www.spaceui.one/tools/avatars).
 * Copyright (c) 2026 Space UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { bloomMarkup } from './bloom'

export function taygetaMarkup(body: string, palette: string[], clip: string, uid: string, seed: number, defs: string) {
  return bloomMarkup(body, palette, clip, uid, seed, defs, 'taygeta', {
    count: [12, 17], spread: 0.6, size: [0.1, 0.35], blur: 2, focus: 28, highlight: 0.15, colorOffset: 0,
  })
}
