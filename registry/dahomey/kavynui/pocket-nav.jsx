'use client'

/**
 * Pocket Nav, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef, useState } from 'react'
import { motion, useScroll, useMotionValueEvent } from 'motion/react'

export default function PocketNav({ links = ['Features', 'Stories', 'Docs'] }) {
  const ref = useRef(null)
  const { scrollY } = useScroll({ container: ref })
  const [pocket, setPocket] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setPocket(v > 40))
  return (
    <div className="relative h-72 w-full max-w-md overflow-hidden rounded-xl border border-border bg-background">
      <motion.header
        layout
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className={`absolute z-10 flex items-center gap-4 border-border ${pocket ? 'left-1/2 top-3 -translate-x-1/2 rounded-full border bg-surface-2/90 px-4 py-2 shadow-lg ' : 'inset-x-0 top-0 border-b bg-background px-5 py-3.5'}`}
      >
        <motion.span layout className="size-4 rounded bg-foreground" />
        {links.map((l) => <motion.span layout key={l} className="text-xs text-muted-foreground">{l}</motion.span>)}
        <motion.span layout className={`${pocket ? '' : 'ml-auto'} rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-background`}>Join</motion.span>
      </motion.header>
      <div ref={ref} className="h-full overflow-y-auto px-5 pb-6 pt-16">
        <div className="text-xs text-muted-foreground">scroll inside this box</div>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="mt-4 rounded-xl border border-border bg-surface-1 p-4">
            <div className="h-2.5 w-1/3 rounded bg-border" /><div className="mt-2 h-2 w-4/5 rounded bg-border" /><div className="mt-1.5 h-2 w-3/5 rounded bg-border" />
          </div>
        ))}
      </div>
    </div>
  )
}
