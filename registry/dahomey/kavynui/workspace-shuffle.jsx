'use client'

/**
 * Workspace Shuffle, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const WS = [{ n: 'Lagune Studio', c: 'var(--primary)', m: 12 }, { n: 'Personal', c: 'var(--brand-3)', m: 1 }, { n: 'Side project', c: 'var(--brand-2)', m: 3 }]

export default function WorkspaceShuffle({ workspaces = WS }) {
  const [order, setOrder] = useState(workspaces.map((_, i) => i))
  const [open, setOpen] = useState(false)
  const pick = (i) => { setOrder([i, ...order.filter((x) => x !== i)]); setOpen(false) }
  return (
    <div className="relative h-64 w-64">
      {order.map((wi, depth) => {
        const w = workspaces[wi]
        return (
          <motion.button key={w.n} onClick={() => (open ? pick(wi) : setOpen(true))}
            animate={open ? { y: depth * 64, scale: 1, opacity: 1 } : { y: depth * 8, scale: 1 - depth * 0.05, opacity: depth > 2 ? 0 : 1 - depth * 0.25 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }} style={{ zIndex: 10 - depth }}
            className="absolute inset-x-0 top-0 flex h-14 items-center gap-3 rounded-xl border border-border bg-surface-2 px-3 text-left ">
            <span className="grid size-8 place-items-center rounded-lg text-xs font-semibold text-background" style={{ background: w.c }}>{w.n[0]}</span>
            <span className="flex-1"><span className="block text-sm text-foreground">{w.n}</span><span className="block text-[11px] text-muted-foreground">{w.m} members</span></span>
            {depth === 0 && !open && <span className="text-xs text-muted-foreground">⇅</span>}
          </motion.button>
        )
      })}
      <AnimatePresence>{open && <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="absolute inset-x-0 text-xs text-muted-foreground" style={{ top: workspaces.length * 64 + 4 }}>close</motion.button>}</AnimatePresence>
    </div>
  )
}
