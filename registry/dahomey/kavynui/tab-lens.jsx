'use client'

/**
 * Tab Lens, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId, useState } from 'react'
import { motion } from 'motion/react'

/** @param {{ items?: any, defaultIndex?: any, onChange?: any }} props */
export default function TabLens({ items = ['Product', 'Customers', 'Changelog', 'Docs'], defaultIndex = 0, onChange = undefined }) {
  const id = useId()
  const [active, setActive] = useState(defaultIndex)
  const [hover, setHover] = useState(null)
  const lens = hover ?? active
  return (
    <nav className="flex rounded-full border border-border bg-surface-1 p-1" onPointerLeave={() => setHover(null)}>
      {items.map((it, i) => (
        <button key={it} onPointerEnter={() => setHover(i)} onClick={() => { setActive(i); onChange?.(i) }} className="relative px-4 py-2 text-sm">
          {lens === i && (
            <motion.span layoutId={id + 'lens'} className="absolute inset-0 rounded-full border border-foreground/10 bg-foreground/[0.06] " transition={{ type: 'spring', stiffness: 420, damping: 32 }} />
          )}
          <motion.span className="relative inline-block" animate={{ scale: lens === i ? 1.1 : 1, color: active === i ? 'var(--foreground)' : lens === i ? 'var(--muted-foreground)' : 'var(--muted-foreground)' }} transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
            {it}
          </motion.span>
          {active === i && <motion.span layoutId={id + 'dot'} className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary" />}
        </button>
      ))}
    </nav>
  )
}
