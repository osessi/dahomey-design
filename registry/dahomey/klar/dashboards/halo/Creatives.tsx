/**
 * Klar, dashboards/halo/Creatives.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Images, Play } from 'lucide-react'
import { Badge, Button } from '../../ui/primitives'
import { Segmented } from '../../ui/layout'
import { benchmarks, channelById, creatives, type Creative } from './data'
import { Thumb } from './Thumbs'
import { Head } from './ui'

/** Creative performance: illustrated thumbnails with hook rate, CTR and CPA against benchmarks. */
export function Creatives() {
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <Head
        title={
          <>
            Creative performance
            <span className="klar-num rounded-md bg-surface-3 px-1.5 text-[11.5px] font-medium text-foreground/78">38</span>
          </>
        }
        sub={`Top creatives by spend · benchmarks: hook ${benchmarks.hook}%, CTR ${benchmarks.ctr}%, CPA $${benchmarks.cpa}`}
        action={
          <>
            <Segmented size="xs" items={['All', 'Video', 'Static', 'UGC']} />
            <Button size="xs" variant="ghost">View all</Button>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-4 @7xl/app:grid-cols-4">
        {creatives.map((c, i) => (
          <CreativeCard key={c.name} c={c} rank={i + 1} />
        ))}
      </div>
    </section>
  )
}

function CreativeCard({ c, rank }: { c: Creative; rank: number }) {
  const ch = channelById[c.channel]
  const video = !!c.duration
  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface-1 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-border">
      <div className="relative m-1.5 mb-0 aspect-[16/10] overflow-hidden rounded-[12px] bg-surface-3">
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]">
          <Thumb kind={c.thumb} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-black/45" />
        {/* chips */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          <span className="klar-num grid size-[22px] place-items-center rounded-md bg-black/55 text-[11px] font-semibold text-white">{rank}</span>
          <span className="inline-flex h-[22px] items-center gap-1 rounded-md bg-white/85 px-1.5 text-[11px] font-medium text-[#1d1d22]">
            {video ? <Play size={10} fill="currentColor" /> : <Images size={11} />}
            {c.format}
          </span>
        </div>
        {video && (
          <span className="klar-num absolute top-2 right-2 inline-flex h-[22px] items-center rounded-md bg-black/55 px-1.5 text-[11px] font-medium text-white">
            {c.duration}
          </span>
        )}
        {/* hold curve overlay */}
        <HoldCurve values={c.hold} label={video ? 'Hold' : 'Swipe-through'} />
        {video && (
          <span className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 scale-90 place-items-center rounded-full bg-white/85 text-[#1d1d22] opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
            <Play size={16} fill="currentColor" className="ml-0.5" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold tracking-[-0.01em] text-foreground">{c.name}</div>
            <div className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-muted-foreground">
              <span className="size-1.5 shrink-0 rounded-full" style={{ background: ch.color }} />
              {ch.name} · {c.product}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <MetricBar label="Hook rate" value={c.hook} display={`${c.hook.toFixed(1)}%`} max={50} bench={benchmarks.hook} />
          <MetricBar label="CTR" value={c.ctr} display={`${c.ctr.toFixed(1)}%`} max={3.5} bench={benchmarks.ctr} />
          <MetricBar label="CPA" value={c.cpa} display={`$${c.cpa.toFixed(2)}`} max={60} bench={benchmarks.cpa} lowerIsBetter />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3 text-[12px]">
          <span className="text-muted-foreground">
            Spend <b className="klar-num font-semibold text-foreground">${c.spend.toFixed(1)}K</b>
          </span>
          {c.badge ? (
            <Badge tone={c.badge.tone} dot size="xs">
              {c.badge.label}
            </Badge>
          ) : (
            <Badge tone="neutral" size="xs">Steady</Badge>
          )}
        </div>
      </div>
    </article>
  )
}

function MetricBar({
  label,
  value,
  display,
  max,
  bench,
  lowerIsBetter,
}: {
  label: string
  value: number
  display: string
  max: number
  bench: number
  lowerIsBetter?: boolean
}) {
  const beats = lowerIsBetter ? value <= bench : value >= bench
  const color = beats ? 'var(--primary)' : 'color-mix(in oklab, var(--destructive) 70%, var(--surface-3))'
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[12px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="klar-num font-semibold" style={{ color: beats ? 'var(--foreground)' : 'color-mix(in oklab, var(--destructive) 85%, var(--foreground))' }}>
          {display}
        </span>
      </div>
      <div className="relative h-[5px] rounded-full bg-surface-3">
        <span className="klar-grow-x absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(1, value / max) * 100}%`, background: color }} />
        <span className="absolute -top-[3px] -bottom-[3px] w-[2px] -translate-x-1/2 rounded-full bg-foreground/78 ring-2 ring-surface-1" style={{ left: `${(bench / max) * 100}%` }} />
      </div>
    </div>
  )
}

function HoldCurve({ values, label }: { values: number[]; label: string }) {
  const W = 92
  const H = 22
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${H - v * (H - 2)}`).join(' ')
  return (
    <div className="absolute right-2.5 bottom-2 left-2.5 flex items-end justify-between">
      <span className="text-[10.5px] font-medium text-white/90">
        {label} · <span className="klar-num">{Math.round(values.at(-1)! * 100)}%</span>
      </span>
      <svg width={W} height={H} className="overflow-visible">
        <polyline points={`0,${H} ${pts} ${W},${H}`} fill="rgba(255,255,255,.12)" stroke="none" />
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  )
}
