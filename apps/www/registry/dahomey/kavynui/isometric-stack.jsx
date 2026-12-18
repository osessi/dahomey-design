'use client'

/**
 * Isometric Stack, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const LAYERS = [
  { n: 'Edge', c: 'var(--background)' }, { n: 'API', c: 'var(--border)' }, { n: 'Queue', c: 'var(--muted-foreground)' }, { n: 'Database', c: 'var(--muted-foreground)' },
]

export default function IsometricStack({ layers = LAYERS }) {
  const [hover, setHover] = useState(false)
  const [auto, setAuto] = useState(false)
  useEffect(() => { const t = setInterval(() => setAuto((a) => !a), 2600); return () => clearInterval(t) }, [])
  const spread = hover || auto
  return (
    <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="relative grid h-72 w-72 place-items-center">
      {layers.map((l, i) => (
        <motion.div
          key={l.n}
          className="absolute size-36"
          style={{ zIndex: layers.length - i }}
          animate={{ y: (i - (layers.length - 1) / 2) * (spread ? 52 : 14) }}
          transition={{ type: 'spring', stiffness: 160, damping: 18, delay: i * 0.04 }}
        >
          <div className="size-full rounded-xl border bg-surface-2/90 " style={{ transform: 'rotateX(58deg) rotateZ(-45deg)', borderColor: `color-mix(in srgb, ${l.c} 60%, transparent)` }}>
            <div className="grid size-full grid-cols-4 gap-1.5 p-3 opacity-60">{Array.from({ length: 8 }).map((_, k) => <span key={k} className="rounded-sm" style={{ background: `color-mix(in srgb, ${l.c} 20%, transparent)` }} />)}</div>
          </div>
          <motion.span animate={{ opacity: spread ? 1 : 0, x: spread ? 0 : -8 }} className="absolute -right-16 top-1/2 font-mono text-[11px]" style={{ color: l.c }}>{l.n}</motion.span>
        </motion.div>
      ))}
    </div>
  )
}
