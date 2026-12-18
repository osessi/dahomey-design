/**
 * Klar, dashboards/cadence/Kpis.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useMeasure } from '../../lib/use-measure'
import { smoothPath } from '../../charts/lines'
import { stageColor, stages } from './data'

function Trend({ value, good = true, down }: { value: string; good?: boolean; down?: boolean }) {
  const c = good ? 'var(--brand-3)' : 'var(--destructive)'
  const Icon = down ? ArrowDownRight : ArrowUpRight
  return (
    <span className="klar-num inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold whitespace-nowrap" style={{ color: c }}>
      <Icon size={13} strokeWidth={2.5} />
      {value}
    </span>
  )
}

function Kpi({ label, value, unit, trend, foot, children, className }: { label: string; value: string; unit?: string; trend: ReactNode; foot: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col rounded-2xl border border-border bg-surface-1 p-4 transition-shadow hover:ring-1 hover:ring-border', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] text-foreground/78">{label}</span>
        {trend}
      </div>
      <div className="mt-2.5 flex items-baseline gap-1">
        <span className="klar-num text-[30px] leading-none font-medium tracking-[-0.04em]">{value}</span>
        {unit && <span className="text-[13px] text-muted-foreground">{unit}</span>}
      </div>
      <div className="mt-4 h-[26px]">{children}</div>
      <div className="mt-2 truncate text-[11.5px] text-muted-foreground">{foot}</div>
    </div>
  )
}

const open = stages.filter((s) => s.key !== 'won')
const totalOpen = open.reduce((a, s) => a + s.open, 0)

export function KpiRow() {
  return (
    <div className="grid grid-cols-2 gap-4 @3xl/cc:grid-cols-5">
      <Kpi label="Pipeline" value="$12.4M" trend={<Trend value="8%" />} foot="156 open deals">
        <div className="flex h-full flex-col justify-end gap-1.5">
          <div className="flex h-2.5 gap-[3px]">
            {open.map((s, i) => (
              <span key={s.key} className="klar-grow-x rounded-[3px]" style={{ width: `${(s.open / totalOpen) * 100}%`, background: stageColor[s.key], animationDelay: `${i * 60}ms` }} />
            ))}
          </div>
          <div className="flex justify-between text-[9.5px] text-muted-foreground">
            <span>Prospecting</span>
            <span>Negotiation</span>
          </div>
        </div>
      </Kpi>
      <Kpi label="Weighted" value="$4.1M" trend={<Trend value="5%" />} foot="33% of pipeline">
        <div className="flex h-full items-end gap-[2px]">
          {Array.from({ length: 31 }, (_, i) => {
            const on = i < Math.round(31 * (4.1 / 12.4))
            return (
              <span
                key={i}
                className="klar-grow-y flex-1 rounded-full"
                style={{
                  height: on ? `${55 + (i % 3) * 15}%` : '35%',
                  background: on ? 'var(--primary)' : 'var(--surface-3)',
                  animationDelay: `${i * 12}ms`,
                }}
              />
            )
          })}
        </div>
      </Kpi>
      <Kpi label="Win rate" value="27" unit="%" trend={<Trend value="2 pts" />} foot={<><span className="font-medium text-brand-3">31 won</span> · 84 lost</>}>
        <div className="flex h-full flex-col justify-end">
          <div className="flex h-2.5 gap-[3px]">
            <span className="klar-grow-x rounded-[3px] bg-brand-3" style={{ width: '27%' }} />
            <span className="klar-hatch flex-1 rounded-[3px] bg-destructive/12" />
          </div>
          <div className="mt-1.5 flex justify-between text-[9.5px] text-muted-foreground">
            <span>Won</span>
            <span>Lost</span>
          </div>
        </div>
      </Kpi>
      <Kpi label="Avg cycle" value="46" unit="days" trend={<Trend value="4 d" down />} foot="Trailing 6 quarters">
        <CycleTrend />
      </Kpi>
      <Kpi label="Coverage" value="3.2" unit="×" trend={<Trend value="0.4×" />} foot="$4.5M vs. $1.4M to go" className="col-span-2 @3xl/cc:col-span-1">
        <div className="relative flex h-full items-end gap-1 pb-0.5">
          {[1, 1, 1, 0.2].map((f, i) => (
            <span key={i} className="relative h-3 flex-1 overflow-hidden rounded-[4px] bg-surface-3">
              <span className="klar-grow-x absolute inset-y-0 left-0 rounded-[4px] bg-primary" style={{ width: `${f * 100}%`, opacity: 0.55 + i * 0.15, animationDelay: `${i * 90}ms` }} />
            </span>
          ))}
          <span className="absolute top-0 bottom-0 w-[2px] rounded-full bg-foreground" style={{ left: 'calc(75% - 2px)' }} />
          <span className="klar-num absolute -top-1.5 right-[calc(25%+5px)] text-[9.5px] whitespace-nowrap text-foreground/78">3× goal</span>
        </div>
      </Kpi>
    </div>
  )
}

function CycleTrend() {
  const [ref, { width }] = useMeasure()
  const v = [58, 55, 53, 51, 50, 46]
  const h = 26
  const pts = v.map((d, i) => [4 + (i / (v.length - 1)) * (width - 8), 3 + ((d - 44) / 16) * (h - 6)] as [number, number])
  return (
    <div ref={ref} className="h-full">
      {width > 0 && (
        <svg width={width} height={h} className="overflow-visible">
          <path d={smoothPath(pts)} fill="none" stroke="var(--primary)" strokeWidth={1.75} strokeLinecap="round" />
          {pts.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 3.5 : 2} fill={i === pts.length - 1 ? 'var(--primary)' : 'var(--surface-1)'} stroke="var(--primary)" strokeWidth={1.5} />
          ))}
        </svg>
      )}
    </div>
  )
}
