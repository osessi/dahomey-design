/**
 * Klar, dashboards/cadence/RiskAside.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CalendarClock, FileSignature, Mail, MoreHorizontal, PhoneCall, Sparkles, UserPlus } from 'lucide-react'
import { Aside } from '../../shell/shell'
import { Avatar, AvatarStack, Badge, Button, IconButton, IconTile, type Tone } from '../../ui/primitives'
import { atRisk, stageColor, stages } from './data'

export function CompanyMark({ hue, name, size = 34 }: { hue: number; name: string; size?: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-[10px] font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `hsl(${hue} 58% 58%)` }}
    >
      <span className="absolute -top-2 -left-2 size-5 rounded-full bg-white/20" />
      <span className="relative">{name[0]}</span>
    </span>
  )
}

export function StageBadge({ stage }: { stage: keyof typeof stageColor }) {
  const c = stageColor[stage]
  return (
    <span className="inline-flex h-[22px] items-center gap-1.5 rounded-md bg-surface-3 px-2 text-[11.5px] font-medium whitespace-nowrap text-foreground/78">
      <span className="size-1.5 rounded-full" style={{ background: c }} />
      {stages.find((s) => s.key === stage)!.label}
    </span>
  )
}

function RiskMeter({ score }: { score: number }) {
  return (
    <span className="flex items-end gap-[2px]" aria-label={`Risk ${score} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full"
          style={{
            height: 5 + i * 2.2,
            background: i < score ? (score >= 4 ? 'var(--destructive)' : 'color-mix(in srgb, var(--primary) 45%, var(--brand-3))') : 'var(--surface-3)',
          }}
        />
      ))}
    </span>
  )
}

const actions: { icon: typeof Mail; tone: Tone; title: string; meta: string; cta: string }[] = [
  { icon: UserPlus, tone: 'red', title: 'Find a new champion at Aldermoor Health', meta: '$480K · Head of Ops left on Nov 14', cta: 'Map contacts' },
  { icon: FileSignature, tone: 'accent', title: 'Send mutual action plan to Kestrel Freight', meta: '$410K · close date moved twice', cta: 'Draft plan' },
  { icon: PhoneCall, tone: 'amber', title: 'Book exec sponsor call with Westmere', meta: '$290K · no economic buyer yet', cta: 'Schedule' },
  { icon: Mail, tone: 'blue', title: 'Nudge 9 stale Discovery deals', meta: '$640K idle for 30+ days', cta: 'Review' },
]

export function RiskAside() {
  const total = atRisk.reduce((a, d) => a + d.amount, 0)
  return (
    <Aside width={340} className="px-5 py-5 [@container_app_(max-width:1439px)]:hidden!">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Deals at risk</h3>
          <p className="klar-num mt-0.5 text-[12.5px] text-muted-foreground">
            5 deals · ${(total / 1000).toFixed(2)}M in late stages
          </p>
        </div>
        <IconButton icon={MoreHorizontal} label="Risk options" size="xs" />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {atRisk.map((d) => (
          <div key={d.account} className="group rounded-xl border border-border bg-surface-1 p-3 transition-colors hover:border-input">
            <div className="flex items-start gap-2.5">
              <CompanyMark hue={d.hue} name={d.account} size={32} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13.5px] font-medium">{d.account}</span>
                  <span className="klar-num text-[13.5px] font-semibold">${d.amount}K</span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
                  <span className="truncate">{d.deal}</span>
                  <RiskMeter score={d.score} />
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5">
              <StageBadge stage={d.stage} />
              <span className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
                <Badge tone={d.score >= 4 ? 'red' : 'amber'} size="xs" className="min-w-0 truncate">
                  {d.reasons[0]}
                </Badge>
                {d.reasons.length > 1 && <span className="klar-num text-[11px] text-muted-foreground">+{d.reasons.length - 1}</span>}
              </span>
              <Avatar name={d.owner} size={20} single />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-7 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
          <Sparkles size={15} className="text-primary" />
          Next best actions
        </h3>
        <Badge tone="accent" size="xs">
          4 new
        </Badge>
      </div>
      <div className="mt-3 flex flex-col">
        {actions.map((a) => (
          <div key={a.title} className="flex items-start gap-3 border-t border-border py-3 first:border-t-0">
            <IconTile icon={a.icon} tone={a.tone} variant="soft" size={30} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] leading-snug font-medium">{a.title}</div>
              <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{a.meta}</div>
              <button className="mt-1.5 text-[12px] font-semibold text-primary hover:underline">{a.cta} →</button>
            </div>
          </div>
        ))}
      </div>

      <div className="relative mt-auto overflow-hidden rounded-2xl border border-border bg-surface-2 p-4">
        <div className="relative flex items-center justify-between">
          <span className="flex items-center gap-2 text-[13.5px] font-medium">
            <CalendarClock size={15} className="text-primary" /> Forecast call
          </span>
          <span className="text-[12px] text-muted-foreground">Thu · 10:00</span>
        </div>
        <p className="relative mt-2 text-[12.5px] leading-relaxed text-foreground/78">
          Commit sits at <b className="klar-num font-semibold text-foreground">$4.65M</b>, $350K short of quota. Bring upside on Peregrine and Brightwater.
        </p>
        <div className="relative mt-3 flex items-center justify-between">
          <AvatarStack names={['Alban Hounkpè', 'Mahouna Capo', 'Prisca Avocè', 'Florent Wabi', 'Cédric Sanni']} size={24} max={4} />
          <Button size="xs" variant="primary">
            Open prep doc
          </Button>
        </div>
      </div>
    </Aside>
  )
}
