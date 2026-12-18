/**
 * AI mark, from Quill (https://www.quilldesignsystem.com).
 * No licence published by the author; imported with the owner's decision of 7 Dec 2026, author credited: Craftwell, https://www.quilldesignsystem.com.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from 'react'
import { cn } from '@/lib/utils'

// Two four-point stars, each its own path so the gradient spans each star (a
// shared gradient left the small star one flat colour). Approved 2026-10-02.
const BIG = 'M10 4.5Q11.6 12.4 19.5 14Q11.6 15.6 10 23.5Q8.4 15.6 0.5 14Q8.4 12.4 10 4.5Z'
const SMALL = 'M18.4 0.8Q19.25 4.95 23.4 5.8Q19.25 6.65 18.4 10.8Q17.55 6.65 13.4 5.8Q17.55 4.95 18.4 0.8Z'
// At 16px and under two stars blur together, so draw one.
const SOLO = 'M12 1Q13.9 10.1 23 12Q13.9 13.9 12 23Q10.1 13.9 1 12Q10.1 10.1 12 1Z'

// The icon scale's steps, in px, so the mark can pick its drawing from a step name. Written as
// whole class names so Tailwind finds them. w-/h- rather than size-: a part that sizes its icons
// (a Button, a Badge) skips an svg whose class says size-, and the mark should follow the part.
const STEPS = {
  'icon-3xs': [8, 'size-2'],
  'icon-2xs': [10, 'size-2.5'],
  'icon-xs': [12, 'size-3'],
  'icon-sm': [14, 'size-3.5'],
  'icon-md': [16, 'size-4'],
  'icon-lg': [18, 'size-4.5'],
  'icon-xl': [20, 'size-5'],
  'icon-2xl': [24, 'size-6'],
  'icon-3xl': [28, 'size-7'],
} as const
export type AiMarkSize = keyof typeof STEPS

// Sized by a step of the icon scale (`size="icon-md"`); a number still works but is off the scale.
/** Quill's AI sparkle — the one icon that means AI, drawn in one colour (the theme's primary) with a one-star cut for 16px and under. */
export function AiMark({ size = 'icon-lg', label, className }: { size?: AiMarkSize | number; label?: string; className?: string }) {
  const [px, stepClass] = typeof size === 'number' ? [size, ''] : STEPS[size]
  const paths = px <= 16 ? [SOLO] : [BIG, SMALL]
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      className={cn('inline-block shrink-0 text-primary', stepClass, className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {paths.map((d, i) => <path key={i} d={d} fill="currentColor" />)}
    </svg>
  )
}
