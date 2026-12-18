'use client'

/**
 * Threat Feed, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const COUNTRIES = ['US', 'DE', 'IN', 'BR', 'SG', 'NL', 'FR', 'JP', 'GB', 'VN']
const RULES = [
  { rule: 'SQLi attempt', act: 'Block' }, { rule: 'Bot score < 10', act: 'Challenge' }, { rule: 'Rate limit /login', act: 'Block' },
  { rule: 'Path traversal', act: 'Block' }, { rule: 'Known bad ASN', act: 'Challenge' }, { rule: 'XSS payload', act: 'Block' },
]
let uid = 0
const make = () => {
  const r = RULES[(Math.random() * RULES.length) | 0]
  return { id: ++uid, cc: COUNTRIES[(Math.random() * COUNTRIES.length) | 0], ip: `${(Math.random() * 223 + 1) | 0}.${(Math.random() * 255) | 0}.x.x`, ...r }
}

// Security events sliding into a live list. New rows push old ones out.
export default function ThreatFeed({ rows = 5, interval = 1400 }) {
  const [items, setItems] = useState(() => Array.from({ length: rows }, (_, i) => ({ id: `sample-${i}`, cc: COUNTRIES[(i * 3) % COUNTRIES.length], ip: `${31 + (i * 47) % 192}.${(i * 61 + 17) % 255}.x.x`, ...RULES[i % RULES.length] })))
  const [total, setTotal] = useState(18244)
  const paused = useRef(false)
  useEffect(() => {
    const id = setInterval(() => {
      if (paused.current || document.hidden) return
      setItems((l) => [make(), ...l].slice(0, rows))
      setTotal((t) => t + 1 + ((Math.random() * 4) | 0))
    }, interval)
    return () => clearInterval(id)
  }, [rows, interval])
  return (
    <div className="w-[420px] max-w-full overflow-hidden rounded-xl border border-border bg-surface-1"
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}>
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-sm text-foreground">Security events</span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{total.toLocaleString('en-US')} mitigated · 24h</span>
      </div>
      <ul className="relative">
        <AnimatePresence initial={false}>
          {items.map((it, i) => (
            <motion.li key={it.id} layout initial={{ opacity: 0, y: -18, backgroundColor: 'var(--surface-2)' }}
              animate={{ opacity: 1 - i * 0.12, y: 0, backgroundColor: 'var(--surface-1)' }} exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32, backgroundColor: { duration: 1.2 } }}
              className="grid grid-cols-[34px_1fr_auto] items-center gap-3 border-b border-border px-4 py-2.5 text-xs last:border-0">
              <span className="rounded bg-surface-2 px-1.5 py-0.5 text-center font-mono text-[10px] text-muted-foreground">{it.cc}</span>
              <span className="min-w-0 truncate"><span className="text-foreground">{it.rule}</span> <span className="font-mono text-muted-foreground">{it.ip}</span></span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] ${it.act === 'Block' ? 'bg-destructive/15 text-destructive/40' : 'bg-primary/11 text-primary/40'}`}>{it.act}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
