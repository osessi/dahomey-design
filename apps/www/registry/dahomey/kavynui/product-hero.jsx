'use client'

/**
 * Product Hero, from kavynUI (https://www.kavynui.com).
 * Copyright (c) kavynUI (kavynui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

const LOG = [
  ['›', 'Cloning repository', 'text-muted-foreground'], ['›', 'Installing dependencies', 'text-muted-foreground'], ['›', 'Building 41 routes', 'text-muted-foreground'],
  ['✓', 'Build complete in 18.2s', 'text-brand-3/70'], ['›', 'Uploading to 300 edge locations', 'text-muted-foreground'], ['✓', 'Live at example.com', 'text-primary'],
]

// Block: product hero. Headline, two actions, and an app window that runs a real-looking deploy.
export default function ProductHero({ title = 'Ship the site. Skip the servers.', sub = 'Push to main and it is live everywhere in under a minute.', primary = 'Start deploying', secondary = 'Read the docs' }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => !document.hidden && setN((x) => (x >= LOG.length + 3 ? 0 : x + 1)), 700)
    return () => clearInterval(id)
  }, [])
  const done = n >= LOG.length
  return (
    <section className="@container relative w-full overflow-hidden rounded-xl border border-border bg-background">
      <div className="relative grid items-center gap-10 p-6 @4xl:grid-cols-2 @4xl:p-12">
        <div className="min-w-0">
          <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-semibold tracking-[-0.035em] text-foreground [overflow-wrap:anywhere] @2xl:text-5xl">{title}</motion.h2>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mt-4 max-w-md text-muted-foreground [overflow-wrap:anywhere]">{sub}</motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform active:scale-95">{primary}</button>
            <button type="button" className="h-10 rounded-full border border-border px-5 text-sm text-muted-foreground hover:text-foreground">{secondary}</button>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 24, rotateX: 12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          className="overflow-hidden rounded-xl border border-border bg-surface-1 " style={{ transformPerspective: 900 }}>
          <div className="flex items-center gap-1.5 border-b border-border px-3 py-2.5">
            <span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" /><span className="size-2.5 rounded-full bg-border" />
            <span className="ml-3 truncate font-mono text-[11px] text-muted-foreground">deploy · main@8f3c21a</span>
          </div>
          <div className="h-52 space-y-1.5 p-4 font-mono text-xs">
            <AnimatePresence>
              {LOG.slice(0, n).map(([ic, t, c]) => (
                <motion.div key={t} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className={`flex gap-2 ${c}`}><span>{ic}</span><span>{t}</span></motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="h-1 bg-border"><motion.div className="h-full bg-primary" animate={{ width: `${Math.min(1, n / LOG.length) * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} /></div>
          <div className="flex items-center justify-between px-4 py-2.5 text-[11px]">
            <span className={done ? 'text-brand-3/70' : 'text-muted-foreground'}>{done ? 'Ready' : 'Building…'}</span>
            <span className="font-mono text-muted-foreground">{Math.min(n, LOG.length)}/{LOG.length}</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
