/**
 * Klar, dashboards/beacon/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BellRing,
  BookOpen,
  ChartPie,
  ChevronsUpDown,
  CircleCheckBig,
  CircleHelp,
  Compass,
  Goal,
  Home,
  LibraryBig,
  ListChecks,
  MessageCircle,
  Map as MapIcon,
  PencilLine,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
  UsersRound,
  Waypoints,
  Workflow,
} from 'lucide-react'
import { AppFrame, Body, Breadcrumb, Content, MainPanel, NavItem, Sidebar, TopBar } from '../../shell/shell'
import { AvatarStack, Badge, Button, IconButton, SearchField, SelectButton } from '../../ui/primitives'
import { Card } from '../../ui/layout'
import { Sparkline } from '../../charts/lines'
import { cn } from '../../lib/cn'
import { fmt } from '../../lib/format'
import { AgentPanel } from './AgentPanel'
import { JourneyFlow } from './JourneyFlow'
import { IMPACT_C, ProgressMatrix } from './ProgressMatrix'
import { DAYS, GOAL, MONO, SERIF, attribution, attributionTotal, impact, journey, total } from './data'

export default function Beacon() {
  return (
    <AppFrame>
      <BeaconSidebar />
      <MainPanel>
        <Body>
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar
              className="@5xl/app:grid-cols-[1fr_minmax(0,340px)_auto]"
              left={<Breadcrumb items={['Goals', 'Free trial activation']} separator="·" />}
              center={<SearchField placeholder="Search…" />}
              right={
                <>
                  <button type="button" className="mr-1 hidden text-[13.5px] text-muted-foreground hover:text-foreground @6xl/app:block">
                    Need help?
                  </button>
                  <IconButton icon={BellRing} label="Notifications" variant="outline" dot />
                  <IconButton icon={Settings} label="Settings" variant="outline" />
                  <IconButton icon={MessageCircle} label="Open chat" variant="outline" />
                </>
              }
            />
            <Content inner="gap-5">
              <GoalHeader />
              <div className="grid gap-4 @4xl/app:grid-cols-2">
                <TotalCard />
                <ImpactCard />
              </div>
              <ProgressCard />
              <JourneyCard />
              <AttributionCard />
            </Content>
          </div>
          <AgentPanel />
        </Body>
      </MainPanel>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/*  Sidebar                                                           */
/* ------------------------------------------------------------------ */

function BeaconMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 6.5h11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M4 12h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M4 17.5h13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="19.5" cy="6.5" r="2" fill="var(--primary)" />
    </svg>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <div
        className="mb-1.5 px-2.5 text-[11px] tracking-[0.16em] text-muted-foreground uppercase"
        style={{ fontFamily: MONO }}
      >
        {label}
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  )
}

function BeaconSidebar() {
  return (
    <Sidebar
      width={256}
      header={
        <div className="px-3 pt-4 pb-2">
          <button
            type="button"
            className="flex h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-foreground transition-colors hover:bg-surface-2"
          >
            <BeaconMark />
            <span className="flex-1 text-left text-[17px] font-semibold tracking-[-0.02em]">Beacon</span>
            <ChevronsUpDown size={15} className="text-muted-foreground" />
          </button>
        </div>
      }
      footer={
        <div className="flex flex-col gap-0.5">
          <NavItem icon={CircleHelp} label="Help center" />
          <NavItem icon={Settings} label="Settings" />
          <button
            type="button"
            className="mt-2.5 flex items-center gap-3 rounded-2xl border border-input bg-surface-1 p-2 pr-3 text-left transition-colors hover:bg-surface-2"
          >
            <span
              className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl text-white"
              style={{ background: 'var(--brand-3)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 3l7 4v10l-7 4-7-4V7z" fill="rgba(255,255,255,.18)" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M12 3v18M5 7l14 10" stroke="#fff" strokeWidth="1.4" strokeOpacity=".7" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">Lazuli</span>
              <span className="block truncate text-[12px] text-muted-foreground">12 seats · Annual</span>
            </span>
            <span
              className="rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-white"
              style={{ background: 'var(--brand-2)' }}
            >
              Pro
            </span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-0.5">
        <NavItem icon={Home} label="Home" />
        <NavItem
          icon={Sparkles}
          label="Agent"
          trailing={<span className="size-1.5 rounded-full bg-primary" />}
        />
      </div>
      <Group label="Review">
        <NavItem icon={Goal} label="Goals" active count={4} />
        <NavItem icon={ChartPie} label="Reports" />
        <NavItem icon={Activity} label="User activity" />
        <NavItem icon={Waypoints} label="Flow activity" />
      </Group>
      <Group label="Onboarding">
        <NavItem icon={Workflow} label="Flows" count={12} />
        <NavItem icon={ListChecks} label="Checklists" count={5} />
        <NavItem icon={MapIcon} label="Product tours" />
        <NavItem icon={BellRing} label="Nudges" count={8} />
        <NavItem icon={LibraryBig} label="Message library" />
      </Group>
      <Group label="Audience">
        <NavItem icon={UsersRound} label="Users" />
        <NavItem icon={ChartPie} label="Segments" />
      </Group>
    </Sidebar>
  )
}

/* ------------------------------------------------------------------ */
/*  Header + KPIs                                                     */
/* ------------------------------------------------------------------ */

function GoalHeader() {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="truncate text-[30px] leading-[1.1] tracking-[-0.015em] text-foreground" style={{ fontFamily: SERIF }}>
            Free trial activation
          </h1>
          <Badge tone="green" dot className="border border-[color-mix(in_oklab,var(--brand-3)_30%,transparent)]">
            activation
          </Badge>
        </div>
        <p className="mt-1.5 text-[14.5px] text-muted-foreground">Drive activation from signup to first value</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden items-center gap-2 text-[12.5px] text-muted-foreground @6xl/app:flex">
          <AvatarStack names={['Laure Mensah', 'Odile Houngbo', 'Rodrigue Sagbo']} size={24} variant="photo" />
          3 owners
        </span>
        <Button icon={PencilLine} size="md">
          Edit
        </Button>
      </div>
    </div>
  )
}

function KpiCard({
  icon: Icon,
  iconColor,
  label,
  delta,
  value,
  caption,
  side,
}: {
  icon: LucideIcon
  iconColor: string
  label: string
  delta: string
  value: string
  caption: ReactNode
  side: ReactNode
}) {
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex h-12 items-center gap-2.5 border-b border-border bg-surface-2 px-5">
        <Icon size={17} strokeWidth={2.2} style={{ color: iconColor }} />
        <span className="text-[15px] font-semibold tracking-[-0.01em]">{label}</span>
        <span className="ml-auto inline-flex h-6 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--brand-3)_13%,transparent)] px-2 text-[11.5px] font-semibold text-brand-3">
          <TrendingUp size={12} strokeWidth={2.4} />
          {delta}
        </span>
      </div>
      <div className="px-5 pt-5 pb-5">
        <div className="flex items-end justify-between gap-4">
          <div className="klar-num text-[46px] leading-none font-medium tracking-[-0.045em] text-foreground">{value}</div>
          <div className="hidden shrink-0 @5xl/app:block">{side}</div>
        </div>
        <p className="mt-3 text-[14px] text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">{caption}</p>
      </div>
    </Card>
  )
}

function TotalCard() {
  const target = 20_000
  const pct = 15_612 / target
  const ticks = 30
  return (
    <KpiCard
      icon={UsersRound}
      iconColor="color-mix(in srgb, var(--primary) 45%, var(--brand-3))"
      label="Total"
      delta="+18.2%"
      value="15,612"
      caption={
        <>
          Users activated in the <b>last 30 days</b>
        </>
      }
      side={
        <div className="w-[132px]">
          <div className="flex items-baseline justify-between text-[11px] text-muted-foreground">
            <span>Q4 goal</span>
            <span className="klar-num font-semibold text-foreground">{Math.round(pct * 100)}%</span>
          </div>
          <div className="mt-2 flex h-7 items-end gap-[2px]">
            {Array.from({ length: ticks }, (_, i) => {
              const on = i / ticks < pct
              return (
                <span
                  key={i}
                  className="flex-1 rounded-[1px]"
                  style={{
                    height: i % 5 === 4 ? '100%' : '70%',
                    background: on ? `color-mix(in oklab, var(--primary) ${55 + (i / ticks) * 45}%, color-mix(in srgb, var(--brand-2) 50%, var(--brand-3)))` : 'var(--surface-3)',
                  }}
                />
              )
            })}
          </div>
          <div className="klar-num mt-1.5 text-right text-[10.5px] text-muted-foreground" style={{ fontFamily: MONO }}>
            of 20,000
          </div>
        </div>
      }
    />
  )
}

function ImpactCard() {
  const last = impact.slice(DAYS - 30)
  const max = Math.max(...last)
  return (
    <KpiCard
      icon={CircleCheckBig}
      iconColor="var(--brand-3)"
      label="Impact"
      delta="+2.3×"
      value="$780K"
      caption={
        <>
          Revenue influenced in the <b>last 30 days</b>
        </>
      }
      side={
        <div className="w-[132px]">
          <div className="flex items-baseline justify-between text-[11px] text-muted-foreground">
            <span>Daily</span>
            <span className="klar-num font-semibold text-foreground">{fmt.usdShort(last[last.length - 1])}</span>
          </div>
          <div className="mt-2 flex h-7 items-end gap-[2px]">
            {last.map((v, i) => (
              <span
                key={i}
                className="klar-grow-y flex-1 rounded-[1px]"
                style={{ height: `${(v / max) * 100}%`, background: IMPACT_C, opacity: 0.45 + (i / last.length) * 0.55, animationDelay: `${i * 12}ms` }}
              />
            ))}
          </div>
          <div className="klar-num mt-1.5 text-right text-[10.5px] text-muted-foreground" style={{ fontFamily: MONO }}>
            {fmt.usd(Math.round(780_000 / 30))}/day avg
          </div>
        </div>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/*  Progress                                                          */
/* ------------------------------------------------------------------ */

function Toggle({ on, color, label, onClick }: { on: boolean; color: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors',
        on ? 'border-input bg-surface-1 text-foreground' : 'border-border bg-transparent text-muted-foreground hover:text-foreground/78',
      )}
    >
      <span
        className="size-3 rounded-[3px] transition-colors"
        style={{ background: on ? color : 'var(--surface-3)' }}
      />
      {label}
    </button>
  )
}

function ProgressCard() {
  const [showTotal, setTotal] = useState(true)
  const [showImpact, setImpact] = useState(true)
  const last30 = total.slice(DAYS - 30)
  const hit = last30.filter((v) => v >= GOAL).length
  const revenue = last30.reduce((a, b) => a + b, 0)
  return (
    <Card className="p-5 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Progress</h3>
          <span className="hidden text-[13px] text-muted-foreground @5xl/app:inline">Revenue from newly activated accounts</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Toggle on={showTotal} color="var(--primary)" label="Total" onClick={() => setTotal((v) => !v)} />
          <Toggle on={showImpact} color={IMPACT_C} label="Impact" onClick={() => setImpact((v) => !v)} />
          <span className="mx-1.5 h-4 w-px bg-input" />
          <SelectButton>Total</SelectButton>
          <SelectButton>Daily</SelectButton>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-surface-2">
        <MiniStat label="30-day revenue" value={fmt.usdShort(revenue)} note="+21.4% vs prior" good />
        <MiniStat label="Influenced share" value={`${((780_000 / revenue) * 100).toFixed(1)}%`} note="up from 9.6%" good />
        <MiniStat label="Days at goal" value={`${hit} / 30`} note={`${fmt.usdShort(GOAL)} daily target`} />
      </div>

      <div className="mt-5">
        <ProgressMatrix showTotal={showTotal} showImpact={showImpact} />
      </div>
    </Card>
  )
}

function MiniStat({ label, value, note, good }: { label: string; value: string; note: string; good?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2 px-4 py-2.5">
      <span className="truncate text-[12.5px] text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="klar-num text-[15px] font-semibold tracking-[-0.02em] text-foreground">{value}</span>
        <span className={cn('hidden text-[11px] @6xl/app:inline', good ? 'text-brand-3' : 'text-muted-foreground')}>{note}</span>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Journey                                                           */
/* ------------------------------------------------------------------ */

function JourneyCard() {
  const first = journey[0].users
  const last = journey[journey.length - 1].users
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Activation journey</h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Trials started in the last 30 days · ribbon width is users
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-4 text-[12px] text-foreground/78 @5xl/app:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-3.5 rounded-[2px] bg-[color-mix(in_oklab,var(--primary)_55%,transparent)]" /> Continued
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-3.5 rounded-[2px] bg-[color-mix(in_oklab,var(--destructive)_55%,transparent)]" /> Dropped off
            </span>
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 text-[12px]">
            <span className="text-muted-foreground">Trial → active</span>
            <span className="klar-num font-semibold text-brand-3">{((last / first) * 100).toFixed(1)}%</span>
          </span>
        </div>
      </div>
      <div className="mt-6 px-1">
        <JourneyFlow />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Compass size={14} className="text-foreground/78" /> Median time to value <b className="klar-num font-semibold text-foreground">2d 4h</b>
        </span>
        <span className="flex items-center gap-1.5">
          <BookOpen size={14} className="text-foreground/78" /> Biggest leak <b className="font-semibold text-foreground">Setup, 13.4%</b>
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <Sparkles size={14} className="text-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]" /> A setup checklist could recover ~1,100 users
        </span>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/*  Attribution                                                       */
/* ------------------------------------------------------------------ */

const kindIcon: Record<string, LucideIcon> = {
  flow: Workflow,
  checklist: ListChecks,
  tour: Compass,
  nudge: BellRing,
}

function AttributionCard() {
  const maxShare = Math.max(...attribution.map((r) => r.count / attributionTotal))
  const cols = 'grid-cols-[minmax(0,1fr)_84px_64px_140px_90px] @6xl/app:grid-cols-[minmax(0,1fr)_84px_64px_140px_90px_78px]'
  return (
    <Card padded={false} className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Attribution</h3>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Activated users by first-touch source</p>
        </div>
        <div className="flex gap-2">
          <Button icon={Users}>Edit sources</Button>
          <Button icon={Settings}>Edit settings</Button>
        </div>
      </div>

      <div className="mt-4">
        <div
          className={cn('grid h-9 items-center gap-4 rounded-[10px] bg-surface-3 px-3 text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase', cols)}
          style={{ fontFamily: MONO }}
        >
          <span>Source</span>
          <span>Status</span>
          <span className="text-right">Count</span>
          <span>% of total</span>
          <span className="text-right">Impact</span>
          <span className="hidden text-right @6xl/app:block">8 weeks</span>
        </div>
        {attribution.map((r) => {
          const Icon = kindIcon[r.kind]
          const share = (r.count / attributionTotal) * 100
          return (
            <div
              key={r.name}
              className={cn('grid h-14 items-center gap-4 border-b border-border px-3 transition-colors last:border-b-0 hover:bg-surface-2', cols)}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[9px] border border-input bg-surface-1 text-foreground/78">
                  <Icon size={15} strokeWidth={2} />
                </span>
                <span className="truncate text-[14px] font-medium">{r.name}</span>
              </span>
              <span>
                <Badge
                  tone={r.status === 'Running' ? 'green' : 'blue'}
                  dot
                  size="xs"
                  className={cn('border', r.status === 'Running' ? 'border-[color-mix(in_oklab,var(--brand-3)_28%,transparent)]' : 'border-[color-mix(in_oklab,var(--primary)_28%,transparent)]')}
                >
                  {r.status}
                </Badge>
              </span>
              <span className="klar-num text-right text-[14px] text-foreground">{fmt.int(r.count)}</span>
              <span className="flex items-center gap-2.5">
                <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                  <span
                    className="klar-grow-x absolute inset-y-0 left-0 rounded-full bg-primary"
                    style={{ width: `${(share / 100 / maxShare) * 100}%` }}
                  />
                </span>
                <span className="klar-num w-11 text-right text-[13px] text-foreground/78">{share.toFixed(1)}%</span>
              </span>
              <span className="klar-num text-right text-[14px] font-semibold text-foreground">{fmt.usd(r.impact)}</span>
              <span className="hidden justify-end @6xl/app:flex">
                <Sparkline values={[...r.trend]} width={70} height={22} color="var(--primary)" area />
              </span>
            </div>
          )
        })}
        <div
          className={cn('grid h-11 items-center gap-4 rounded-[10px] bg-surface-2 px-3 text-[13px]', cols)}
        >
          <span className="font-medium text-foreground/78">All sources</span>
          <span />
          <span className="klar-num text-right font-semibold text-foreground">{fmt.int(attributionTotal)}</span>
          <span className="klar-num text-muted-foreground">100%</span>
          <span className="klar-num text-right font-semibold text-foreground">{fmt.usd(780_000)}</span>
          <span className="hidden @6xl/app:block" />
        </div>
      </div>
    </Card>
  )
}
