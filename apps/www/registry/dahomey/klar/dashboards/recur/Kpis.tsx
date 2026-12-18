/**
 * Klar, dashboards/recur/Kpis.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react'
import { Sparkline } from '../../charts/lines'
import { arcPath } from '../../charts/radial'
import { cn } from '../../lib/cn'
import { useMeasure } from '../../lib/use-measure'
import { history } from './data'

function Chip({ value, good = true, down }: { value: string; good?: boolean; down?: boolean }) {
  const c = good ? 'var(--brand-3)' : 'var(--destructive)'
  const Icon = down ? ArrowDownRight : ArrowUpRight
  return (
    <span
      className="klar-num inline-flex h-[22px] shrink-0 items-center whitespace-nowrap gap-0.5 rounded-full pr-2 pl-1.5 text-[11.5px] font-semibold"
      style={{ color: `color-mix(in oklab, ${c} 85%, var(--foreground))`, background: `color-mix(in oklab, ${c} 12%, transparent)` }}
    >
      <Icon size={12} strokeWidth={2.6} />
      {value}
    </span>
  )
}

function Kpi({
  label,
  value,
  unit,
  chip,
  foot,
  viz,
  side,
  className,
}: {
  label: string
  value: ReactNode
  unit?: string
  chip: ReactNode
  foot: ReactNode
  viz?: ReactNode
  side?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('group relative flex min-w-0 flex-col bg-surface-1 p-[18px] transition-colors hover:bg-surface-2', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-foreground/78">
          <span className="truncate">{label}</span>
          <Info size={13} className="shrink-0 text-muted-foreground/60" />
        </span>
        {chip}
      </div>
      <div className="mt-3.5 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1">
          <span className="klar-num text-[32px] leading-none font-medium tracking-[-0.04em] text-foreground">{value}</span>
          {unit && <span className="text-[14px] text-muted-foreground">{unit}</span>}
        </div>
        {side}
      </div>
      <div className="mt-auto pt-3">{viz}</div>
      <div className="mt-2.5 truncate text-[12px] text-muted-foreground">{foot}</div>
    </div>
  )
}

/* NRR ring: first lap = 100% retained, the outer arc = net expansion past 100%. */
function NrrRing({ value = 1.18, size = 44 }: { value?: number; size?: number }) {
  const c = size / 2
  const r1 = c - 7
  const r2 = c - 2
  const s = -Math.PI / 2
  const extra = (value - 1) * Math.PI * 2
  return (
    <svg width={size} height={size} className="shrink-0">
      <circle cx={c} cy={c} r={r1} fill="none" stroke="color-mix(in oklab, var(--primary) 30%, var(--surface-3))" strokeWidth={4} />
      <path d={arcPath(c, c, r2, s, s + extra)} fill="none" stroke="var(--primary)" strokeWidth={3} strokeLinecap="round" />
      <circle cx={c} cy={c} r={r1 - 5} fill="color-mix(in oklab, var(--primary) 10%, transparent)" />
      <text x={c} y={c + 3.5} textAnchor="middle" className="klar-num fill-primary text-[10px] font-semibold">
        +18
      </text>
    </svg>
  )
}

const arpa = [1092, 1101, 1098, 1112, 1120, 1118, 1131, 1140, 1137, 1152, 1149, 1163, 1170, 1168, 1182, 1179, 1191, 1196, 1204, 1199, 1212, 1219, 1215, 1228, 1232, 1240]
const churn = [2.6, 2.4, 2.9, 2.3, 2.2, 3.1, 2.0, 2.3, 1.9, 2.1, 2.2, 1.9]

export function KpiStrip() {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border @3xl/rc:grid-cols-6 @6xl/rc:grid-cols-5">
      <Kpi
        className="col-span-2 @3xl/rc:col-span-3 @6xl/rc:col-span-1"
        label="MRR"
        value="$482.6K"
        chip={<Chip value="6.8%" />}
        viz={<SparkFill />}
        foot={
          <>
            <span className="font-medium text-foreground/78">+$30.7K</span> net new vs. October
          </>
        }
      />
      <Kpi
        className="@3xl/rc:col-span-3 @6xl/rc:col-span-1"
        label="Net retention"
        value="118"
        unit="%"
        chip={<Chip value="3 pts" />}
        side={<NrrRing />}
        viz={<ScaleBar />}
        foot="Trailing 12 months"
      />
      <Kpi
        className="@3xl/rc:col-span-2 @6xl/rc:col-span-1"
        label="ARPA"
        value="$1,240"
        chip={<Chip value="2.1%" />}
        viz={
          <div className="flex h-[30px] items-end justify-between">
            {arpa.map((v, i) => (
              <span
                key={i}
                className="klar-grow-y w-[2px] rounded-full"
                style={{
                  height: `${((v - 1060) / 180) * 100}%`,
                  background: i >= arpa.length - 6 ? 'var(--primary)' : 'color-mix(in srgb, var(--muted-foreground) 60%, transparent)',
                  opacity: i >= arpa.length - 6 ? 0.55 + (i - (arpa.length - 6)) * 0.09 : 0.55,
                  animationDelay: `${i * 14}ms`,
                }}
              />
            ))}
          </div>
        }
        foot="389 paying accounts"
      />
      <Kpi
        className="@3xl/rc:col-span-2 @6xl/rc:col-span-1"
        label="Logo churn"
        value="1.9"
        unit="%"
        chip={<Chip value="0.3 pts" down good />}
        viz={<ChurnBars />}
        foot={
          <>
            <span className="font-medium text-foreground/78">7 of 362</span> accounts · target ≤ 2.5%
          </>
        }
      />
      <Kpi
        className="@3xl/rc:col-span-2 @6xl/rc:col-span-1"
        label="CAC payback"
        value="11"
        unit="mo"
        chip={<Chip value="1 mo" down good />}
        viz={<PaybackTrack months={11} target={12} />}
        foot="Blended, gross-margin adjusted"
      />
    </div>
  )
}

function SparkFill() {
  const [ref, { width }] = useMeasure()
  return (
    <div ref={ref} className="h-[30px]">
      {width > 0 && <Sparkline values={history.map((h) => h.mrr)} color="var(--primary)" width={width} height={30} area strokeWidth={2} />}
    </div>
  )
}

/** NRR position on a 90–130% scale with the 100% line and a "best-in-class" band. */
function ScaleBar() {
  const pos = (v: number) => ((v - 90) / 40) * 100
  return (
    <div className="relative h-[30px]">
      <div className="absolute inset-x-0 top-[13px] h-1 rounded-full bg-surface-3" />
      <div
        className="klar-hatch absolute top-[11px] h-2 rounded-full"
        style={{ left: `${pos(115)}%`, right: 0, background: 'color-mix(in oklab, var(--primary) 12%, transparent)' }}
      />
      <div className="klar-grow-x absolute top-[13px] left-0 h-1 rounded-full bg-primary" style={{ width: `${pos(118)}%` }} />
      <span className="absolute top-[8px] h-3.5 w-px bg-muted-foreground" style={{ left: `${pos(100)}%` }} />
      <span
        className="absolute top-[9px] size-3 -translate-x-1/2 rounded-full border-[2.5px] border-surface-1 bg-primary shadow-[0_0_0_1px_var(--primary)]"
        style={{ left: `${pos(118)}%` }}
      />
      <span className="klar-num absolute top-[20px] -translate-x-1/2 text-[9.5px] text-muted-foreground" style={{ left: `${pos(100)}%` }}>
        100
      </span>
      <span className="klar-num absolute top-[20px] right-0 text-[9.5px] text-muted-foreground">130</span>
    </div>
  )
}

function ChurnBars() {
  const max = 3.5
  return (
    <div className="relative flex h-[30px] items-end gap-[3px]">
      <span className="absolute inset-x-0 border-t border-dashed border-muted-foreground/60" style={{ bottom: `${(2.5 / max) * 100}%` }} />
      {churn.map((v, i) => (
        <span
          key={i}
          className="klar-grow-y flex-1 rounded-[3px]"
          style={{
            height: `${(v / max) * 100}%`,
            background:
              i === churn.length - 1
                ? 'var(--primary)'
                : v > 2.5
                  ? 'color-mix(in oklab, var(--destructive) 55%, var(--surface-1))'
                  : 'var(--surface-3)',
            animationDelay: `${i * 25}ms`,
          }}
        />
      ))}
    </div>
  )
}

function PaybackTrack({ months, target }: { months: number; target: number }) {
  const total = 18
  return (
    <div className="relative h-[30px] pt-2">
      <div className="flex gap-[3px]">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className="klar-fade h-3 flex-1 rounded-[3px]"
            style={{
              background: i < months ? `color-mix(in oklab, var(--primary) ${40 + (i / months) * 60}%, var(--surface-1))` : 'var(--surface-3)',
              animationDelay: `${i * 25}ms`,
            }}
          />
        ))}
      </div>
      <span
        className="absolute top-0 h-[22px] w-[2px] -translate-x-1/2 rounded-full bg-foreground"
        style={{ left: `calc(${(target / total) * 100}% - 1.5px)` }}
      />
      <span className="klar-num absolute top-[22px] left-0 text-[9.5px] text-muted-foreground">0</span>
      <span className="klar-num absolute top-[22px] -translate-x-1/2 text-[9.5px] text-foreground/78" style={{ left: `${(target / total) * 100}%` }}>
        target {target}
      </span>
      <span className="klar-num absolute top-[22px] right-0 text-[9.5px] text-muted-foreground">18</span>
    </div>
  )
}
