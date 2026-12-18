/**
 * Generated avatar, from Space UI avatars (https://www.spaceui.one/tools/avatars).
 * Copyright (c) 2026 Space UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId, useMemo } from 'react'
import { createAvatar, type AvatarColors } from '../core/create-avatar'
import type { AvatarEffect, AvatarFamily, AvatarVariant } from '../types'
import { AvatarEffect as Effects, DEFAULT_AVATAR_VARIANT } from '../types'

const HEX = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i

export interface AvatarProps {
  /** Deterministic avatar identity. Defaults to "Space UI" when omitted or empty. */
  name?: string
  /**
   * Specific variant (e.g. "triton", "pebble"), family ("gradient", "fluid", "classic", "paletteless"),
   * or "all" to pick deterministically across all available variants.
   * Defaults to DEFAULT_AVATAR_VARIANT.
   */
  variant?: AvatarVariant | AvatarFamily | 'all'
  /**
   * Exactly 5 colors to use for the avatar.
   * If not provided, a harmonious palette is generated from the name.
   */
  colors?: AvatarColors
  /** Rendered size in pixels. Defaults to 64. */
  size?: number
  /** If true, clips the avatar to a full circle. Defaults to false (full rectangle). */
  circle?: boolean
  /** Optional post-processing effect. */
  effect?: AvatarEffect
  /** Whether to animate the avatar. Defaults to false. */
  animate?: boolean
  /** Optional CSS class applied to the wrapper element. */
  className?: string
}

export function Avatar({
  name,
  variant = DEFAULT_AVATAR_VARIANT,
  colors,
  size = 64,
  circle = false,
  effect = 'none',
  animate = false,
  className,
}: AvatarProps) {
  const reactId = useId()

  const svgMarkup = useMemo(() => {
    // Invalid input falls back to the defaults instead of throwing during render.
    const safeColors = Array.isArray(colors) && colors.length === 5 && colors.every((c) => typeof c === 'string' && HEX.test(c)) ? colors : undefined
    const safeSize = typeof size === 'number' && Number.isFinite(size) && size >= 1 && size <= 4096 ? size : 64
    const safeEffect = (Object.values(Effects) as string[]).includes(effect as string) ? effect : 'none'
    return createAvatar({
      name: typeof name === 'string' ? name.slice(0, 256) : undefined,
      variant,
      colors: safeColors,
      size: safeSize,
      circle: circle === true,
      effect: safeEffect,
      animate: animate === true,
      uid: reactId,
    })
  }, [name, variant, colors, size, circle, effect, animate, reactId])

  return <span className={className} dangerouslySetInnerHTML={{ __html: svgMarkup }} />
}
