/**
 * Klar, dashboards/halo/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMemo, useState } from 'react'
import {
  BarChart3,
  BellRing,
  CalendarDays,
  ChevronsUpDown,
  CircleHelp,
  Clock3,
  Gauge,
  GitFork,
  Image,
  LayoutDashboard,
  Megaphone,
  Plug,
  Plus,
  Radio,
  Search,
  Settings,
  Upload,
  UsersRound,
  Wallet,
  Layers,
} from 'lucide-react'
import { AppFrame, Body, Breadcrumb, Content, LogoTile, MainPanel, NavGroup, NavItem, Rail, RailDivider, RailItem, TopBar } from '../../shell/shell'
import { Avatar, AvatarStack, Button, IconButton, SearchField, SelectButton } from '../../ui/primitives'
import { push, pacing } from './data'
import { Switch } from './ui'
import { CompareContext } from './context'
import { KpiRow } from './Kpis'
import { SpendSankey } from './SpendSankey'
import { RoasBubbles } from './RoasBubbles'
import { BudgetPacing } from './BudgetPacing'
import { FlightTimeline } from './FlightTimeline'
import { RevenueSpend } from './RevenueSpend'
import { Creatives } from './Creatives'

export default function Halo() {
  const [compare, setCompare] = useState(true)
  const ctx = useMemo(() => ({ compare, setCompare }), [compare])
  return (
    <CompareContext.Provider value={ctx}>
      <AppFrame>
        <HaloRail />
        <MainPanel>
          <TopBar
            className="@5xl/app:grid-cols-[minmax(0,1fr)_auto]"
            left={<Breadcrumb items={['Marketing', 'Campaign performance']} icons={[Megaphone]} />}
            right={
              <>
                <SearchField placeholder="Search" className="hidden w-[200px] @7xl/app:flex" />
                <IconButton icon={Search} label="Search" className="@7xl/app:hidden" />
                <SelectButton size="sm" icon={CalendarDays}>Last 30 days</SelectButton>
                <Switch
                  on={compare}
                  onChange={setCompare}
                  label={
                    <span>
                      Compare<span className="hidden @6xl/app:inline">: previous period</span>
                    </span>
                  }
                />
                <span className="mx-0.5 hidden h-5 w-px bg-input @6xl/app:block" />
                <Button icon={Upload} className="hidden @6xl/app:inline-flex">Export</Button>
                <Button variant="accent" icon={Plus}>New campaign</Button>
              </>
            }
          />
          <Body>
            <HaloSidebar />
            <Content inner="gap-5 @7xl/app:gap-6">
              <PageHead />
              <KpiRow />
              <SpendSankey />
              <div className="grid gap-5 @7xl/app:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <RoasBubbles />
                <BudgetPacing />
              </div>
              <FlightTimeline />
              <RevenueSpend />
              <Creatives />
              <footer className="flex items-center justify-between border-t border-border pt-4 pb-1 text-[12px] text-muted-foreground">
                <span>Attribution: data-driven, 7-day click / 1-day view · revenue net of discounts, excl. tax & shipping</span>
                <span className="klar-num hidden @5xl/app:inline">Synced Nov 27, 2026 · 10:42 AM</span>
              </footer>
            </Content>
          </Body>
        </MainPanel>
      </AppFrame>
    </CompareContext.Provider>
  )
}

/* ------------------------------------------------------------------ */

function HaloMark({ size = 40 }: { size?: number }) {
  return (
    <LogoTile from="var(--brand-3)" to="var(--primary)" size={size}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id="halo-mark-ring" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        {/* outer glow ring */}
        <circle cx="12" cy="12" r="10" stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />
        {/* main halo: open ring with a soft tail */}
        <circle cx="12" cy="12" r="6.6" stroke="url(#halo-mark-ring)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="34 7.5" transform="rotate(-60 12 12)" />
        {/* the light source */}
        <circle cx="17.6" cy="5.9" r="1.9" fill="#fff" />
        <circle cx="12" cy="12" r="2" fill="#fff" fillOpacity="0.9" />
      </svg>
    </LogoTile>
  )
}

function HaloRail() {
  return (
    <Rail
      logo={<HaloMark />}
      footer={
        <>
          <RailItem icon={CircleHelp} label="Help" />
          <RailItem icon={BellRing} label="Notifications" dot />
          <span className="mt-2">
            <Avatar name="Aurore Noudéhou" variant="photo" size={34} />
          </span>
        </>
      }
    >
      <RailItem icon={LayoutDashboard} label="Home" />
      <RailItem icon={Megaphone} label="Marketing" active tone="var(--primary)" />
      <RailItem icon={UsersRound} label="Customers" />
      <RailItem icon={Image} label="Creative studio" />
      <RailItem icon={BarChart3} label="Reports" />
      <RailDivider />
      <RailItem icon={Plug} label="Integrations" />
      <RailItem icon={Settings} label="Settings" />
    </Rail>
  )
}

function SoleneMark() {
  return (
    <span
      className="grid size-8 shrink-0 place-items-center rounded-[10px] text-[15px] font-semibold text-destructive"
      style={{ background: '#fff1f2', fontFamily: 'var(--font-sans)' }}
    >
      S
    </span>
  )
}

function HaloSidebar() {
  const remaining = pacing.reduce((a, p) => a + p.budget - p.actual, 0)
  return (
    <aside className="hidden w-[232px] shrink-0 flex-col border-r border-border @5xl/app:flex">
      <div className="px-3 pt-4 pb-2">
        <button type="button" className="flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-surface-2">
          <SoleneMark />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold tracking-[-0.01em]">Solène Skin</span>
            <span className="block truncate text-[12px] text-muted-foreground">Growth · 6 channels</span>
          </span>
          <ChevronsUpDown size={15} className="text-muted-foreground" />
        </button>
      </div>
      <div className="klar-scroll-thin flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4">
        <div className="flex flex-col gap-0.5">
          <NavItem icon={Gauge} label="Overview" active />
          <NavItem icon={Megaphone} label="Campaigns" count={14} />
          <NavItem icon={Radio} label="Channels" count={6} />
          <NavItem icon={UsersRound} label="Audiences" count={9} />
          <NavItem icon={Image} label="Creatives" count={38} />
          <NavItem icon={GitFork} label="Attribution" />
          <NavItem icon={Wallet} label="Budgets" trailing={<span className="size-1.5 rounded-full bg-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]" />} />
        </div>
        <NavGroup label="Saved views">
          <NavItem size="sm" icon={Layers} iconColor="var(--primary)" label="Holiday push" />
          <NavItem size="sm" icon={Layers} iconColor="color-mix(in srgb, var(--brand-2) 55%, var(--destructive))" label="Creator program" />
          <NavItem size="sm" icon={Layers} iconColor="var(--brand-3)" label="Retention & LTV" />
          <NavItem size="sm" icon={Layers} iconColor="var(--brand-2)" label="Prospecting tests" />
        </NavGroup>
        <NavGroup label="Shared with" collapsible={false}>
          <div className="flex items-center justify-between px-2.5 py-1">
            <AvatarStack names={['Aurore Noudéhou', 'Victor Adanlé', 'Honorine Agbo', 'Kafui Dossou', 'Hervé Zannou', 'Alban Glèlè']} size={24} max={4} variant="photo" />
            <button type="button" className="text-[12.5px] font-medium text-foreground/78 hover:text-foreground">Invite</button>
          </div>
        </NavGroup>
      </div>
      <div className="shrink-0 px-3 pb-3">
        <PushCard remaining={remaining} />
      </div>
    </aside>
  )
}

function PushCard({ remaining }: { remaining: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-2 p-3.5">
      <div className="relative flex items-center justify-between">
        <span className="text-[13.5px] font-semibold">Holiday push</span>
        <span className="inline-flex items-center gap-1 rounded-md bg-primary/12 px-1.5 py-0.5 text-[11px] font-semibold text-[color-mix(in_oklab,var(--primary)_80%,var(--foreground))]">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" /> Live
        </span>
      </div>
      <div className="relative mt-2.5 flex items-baseline gap-1.5">
        <span className="klar-num text-[22px] leading-none font-medium tracking-[-0.03em]">Day {push.day}</span>
        <span className="klar-num text-[12.5px] text-muted-foreground">of {push.of}</span>
      </div>
      <div className="relative mt-3 flex h-4 items-end gap-[2px]">
        {Array.from({ length: push.of }, (_, i) => {
          const done = i < push.day
          const now = i === push.day - 1
          const peak = i === 17 || i === 20 // Black Friday, Cyber Monday
          return (
            <span
              key={i}
              className="flex-1 rounded-full"
              style={{
                height: now ? 16 : peak ? 12 : 8,
                background: now ? 'var(--primary)' : done ? 'color-mix(in oklab, var(--primary) 55%, var(--surface-3))' : peak ? 'color-mix(in srgb, var(--muted-foreground) 60%, transparent)' : 'var(--surface-3)',
              }}
            />
          )
        })}
      </div>
      <div className="klar-num relative mt-2 flex justify-between text-[10.5px] text-muted-foreground">
        <span>{push.start}</span>
        <span className="absolute -translate-x-1/2 text-foreground/78" style={{ left: `${((push.day - 0.5) / push.of) * 100}%` }}>BF</span>
        <span>{push.end}</span>
      </div>
      <div className="relative mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[12px]">
        <span className="text-muted-foreground">Budget left</span>
        <span className="klar-num font-semibold text-foreground">${remaining.toFixed(1)}K</span>
      </div>
    </div>
  )
}

function PageHead() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-foreground">Campaign performance</h1>
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-border bg-surface-1 px-2.5 text-[12px] font-medium text-foreground/78">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative size-2 rounded-full bg-primary" />
            </span>
            Black Friday · live
          </span>
        </div>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Paid and owned channels for Solène · <span className="klar-num">Oct 29 – Nov 27, 2026</span> vs. previous 30 days
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 text-[12.5px] text-muted-foreground @6xl/app:flex">
          <Clock3 size={14} /> Updated 4 min ago
        </span>
        <SelectButton icon={GitFork}>Data-driven attribution</SelectButton>
      </div>
    </div>
  )
}
