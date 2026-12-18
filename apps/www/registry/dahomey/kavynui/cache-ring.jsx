'use client'

/**
 * Cache Ring, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'

// Cache hit ratio donut. The arc springs to each new value and the number follows it.
export default function CacheRing({ label = 'Cache hit ratio', values = [0.82, 0.91, 0.87, 0.94], interval = 2400, size = 180 }) {
  const [i, setI] = useState(0)
  const v = useSpring(0, { stiffness: 70, damping: 18 })
  const pct = useTransform(v, (x) => `${(x * 100).toFixed(1)}%`)
  useEffect(() => { v.set(values[i % values.length] ?? 0) }, [i, values, v])
  useEffect(() => { const id = setInterval(() => !document.hidden && setI((n) => n + 1), interval); return () => clearInterval(id) }, [interval])
  const r = size / 2 - 12, C = 2 * Math.PI * r
  const dash = useTransform(v, (x) => `${x * C} ${C}`)
  return (
    <div className="flex w-[360px] max-w-full items-center gap-5 rounded-xl border border-border bg-surface-1 p-4">
      <svg width={size * 0.62} height={size * 0.62} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 shrink-0">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="12" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--primary)" strokeWidth="12" strokeLinecap="round" style={{ strokeDasharray: dash }} />
      </svg>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <motion.div className="mt-1 font-mono text-3xl tabular-nums tracking-tight text-foreground">{pct}</motion.div>
        <div className="mt-2 flex gap-3 text-[11px]"><span className="flex items-center gap-1.5 text-muted-foreground"><i className="size-2 rounded-sm bg-primary" />Served from edge</span><span className="flex items-center gap-1.5 text-muted-foreground"><i className="size-2 rounded-sm bg-border" />Origin</span></div>
      </div>
    </div>
  )
}
