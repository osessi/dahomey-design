/**
 * Klar, dashboards/lumen/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { LucideIcon } from 'lucide-react'
import {
  Bell,
  CalendarDays,
  ChartColumn,
  ChartPie,
  CircleDollarSign,
  CircleHelp,
  Clock,
  Compass,
  Eye,
  Gem,
  GraduationCap,
  House,
  ListFilter,
  MessageSquareText,
  Search,
  Settings,
  Share,
  Tag,
  Upload,
  UserRound,
  Users,
} from 'lucide-react'
import { AppFrame, Body, Breadcrumb, Content, MainPanel, NavGroup, NavItem, Sidebar, TopBar } from '../../shell/shell'
import { Avatar, Button, Delta, SearchField } from '../../ui/primitives'
import { StatCard, Tabs } from '../../ui/layout'
import { cn } from '../../lib/cn'
import { CoachingCard, RhythmCard } from './Coaching'
import { LeadSources } from './LeadSources'
import { ConversionCard, FunnelCard, MixCard, PremiumCard, RevenueCard } from './panels'

export default function Lumen() {
  return (
    <AppFrame>
      <LumenRail />
      <MainPanel>
        <TopBar
          left={<Breadcrumb items={['Insights', 'Insights & analytics']} />}
          center={<SearchField placeholder="Search consults, patients, counselors…" />}
          right={
            <>
              <Button icon={Upload} className="hidden @4xl/app:inline-flex">Export</Button>
              <Button variant="accent" icon={Share}>Share report</Button>
            </>
          }
        />
        <Body>
          <InsightsSidebar />
          <Content inner="gap-5">
            <Header />
            <div className="grid grid-cols-2 gap-4 @6xl/app:grid-cols-4">
              <StatCard label="Total consults" value="196" icon={MessageSquareText} tone="green" iconVariant="solid" footer={<Delta value={3}>this week</Delta>} />
              <StatCard label="Potential revenue" value="$96K" icon={CircleDollarSign} tone="orange" iconVariant="solid" footer={<Delta value="+$4K">vs. October</Delta>} />
              <StatCard label="Premium revenue" value="$86K" icon={Gem} tone="blue" iconVariant="solid" footer={<Delta value="17">premium wins</Delta>} />
              <StatCard label="Avg consult time" value="7" unit="min" icon={Clock} tone="violet" iconVariant="solid" footer={<Delta value="196">recorded consults</Delta>} />
            </div>
            <div className="grid gap-5 @6xl/app:grid-cols-2">
              <ConversionCard />
              <MixCard />
            </div>
            <div className="grid gap-5 @min-[1400px]/app:grid-cols-2">
              <RevenueCard />
              <FunnelCard />
            </div>
            <div className="grid gap-5 @min-[1400px]/app:grid-cols-2">
              <LeadSources />
              <PremiumCard />
            </div>
            <div className="grid gap-5 @min-[1400px]/app:grid-cols-[1.6fr_1fr]">
              <CoachingCard />
              <RhythmCard />
            </div>
          </Content>
        </Body>
      </MainPanel>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/*  Rail                                                              */
/* ------------------------------------------------------------------ */

function WaveLogo() {
  const bars = [5, 9, 14, 8, 17, 11, 6, 13, 9, 4]
  return (
    <span
      className="relative grid size-10 place-items-center overflow-hidden rounded-xl"
      style={{ background: 'var(--brand-3)' }}
    >
      <svg width="24" height="20" viewBox="0 0 24 20" aria-hidden>
        {bars.map((h, i) => (
          <rect key={i} x={1.2 + i * 2.3} y={10 - h / 2} width={1.2} height={h} rx={0.6} fill="#fff" opacity={0.55 + (h / 17) * 0.45} />
        ))}
      </svg>
    </span>
  )
}

function RailTile({ icon: Icon, tone, label, active }: { icon: LucideIcon; tone: string; label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-current={active ? 'page' : undefined}
      className={cn('grid size-10 place-items-center rounded-xl transition-[transform,box-shadow] duration-150 hover:-translate-y-px', active && 'ring-2 ring-offset-2 ring-offset-background')}
      style={{
        background: `color-mix(in oklab, ${tone} ${active ? 16 : 11}%, var(--background))`,
        color: tone,
        ['--tw-ring-color' as string]: `color-mix(in oklab, ${tone} 45%, transparent)`,
      }}
    >
      <Icon size={18} strokeWidth={2.1} fill="currentColor" fillOpacity={0.22} />
    </button>
  )
}

function LumenRail() {
  return (
    <nav aria-label="Apps" className="hidden w-[68px] shrink-0 flex-col items-center py-3.5 @3xl/app:flex">
      <WaveLogo />
      <span className="my-3 h-px w-4 bg-input" />
      <div className="flex flex-col items-center gap-2.5">
        <RailTile icon={House} tone="var(--brand-2)" label="Home" />
        <RailTile icon={MessageSquareText} tone="var(--primary)" label="Consult insights" active />
        <RailTile icon={ChartPie} tone="color-mix(in srgb, var(--primary) 55%, var(--foreground))" label="Reports" />
        <RailTile icon={GraduationCap} tone="var(--primary)" label="Training" />
      </div>
      <span className="my-3 h-px w-4 bg-input" />
      <button
        type="button"
        aria-label="Settings"
        title="Settings"
        className="grid size-10 place-items-center rounded-xl bg-surface-3 text-foreground/78 transition-colors hover:text-foreground"
      >
        <Settings size={18} strokeWidth={2.1} />
      </button>
      <div className="mt-auto flex flex-col items-center gap-2">
        <button aria-label="Help" className="grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-surface-3 hover:text-foreground">
          <CircleHelp size={18} />
        </button>
        <button aria-label="Notifications" className="relative grid size-9 place-items-center rounded-xl text-muted-foreground hover:bg-surface-3 hover:text-foreground">
          <Bell size={18} />
          <span className="absolute top-1.5 right-2 size-1.5 rounded-full bg-destructive ring-2 ring-background" />
        </button>
        <Avatar name="Basile Dossou" variant="photo" size={34} className="mt-1 rounded-[11px]" />
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/*  Sub-sidebar                                                       */
/* ------------------------------------------------------------------ */

function InsightsSidebar() {
  return (
    <Sidebar
      width={244}
      className="border-r border-border pt-4"
      footer={
        <div className="rounded-2xl border border-border bg-surface-2 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-lg bg-surface-1 ring-1 ring-border">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <circle cx="8" cy="8" r="6.2" fill="none" stroke="var(--primary)" strokeWidth="1.6" />
                <circle cx="8" cy="8" r="3.4" fill="none" stroke="var(--primary)" strokeWidth="1.6" />
                <circle cx="8" cy="8" r="1.2" fill="var(--primary)" />
              </svg>
            </span>
            <span className="text-[13.5px] font-medium">Observe &amp; coach</span>
          </div>
          <div className="mt-3.5 flex h-1.5 gap-1">
            <span className="klar-grow-x rounded-full bg-primary" style={{ width: '42%' }} />
            <span className="flex-1 rounded-full bg-surface-3" />
          </div>
          <div className="mt-3 flex items-center justify-between text-[12.5px]">
            <span className="text-muted-foreground">
              Phase 2 · Day <span className="klar-num">38/90</span>
            </span>
            <button className="font-semibold text-[color-mix(in_oklab,var(--primary)_80%,var(--foreground))] hover:underline">View plan</button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-0.5">
        <NavItem icon={ChartPie} label="Overview" active />
        <NavItem icon={Compass} label="Coaching" count={4} />
        <NavItem icon={UserRound} label="Consult feedback" count={12} />
        <NavItem icon={Tag} label="Tags" />
        <NavItem icon={Search} label="Searches" />
      </div>
      <NavGroup label="Saved views">
        <NavItem size="sm" icon={Eye} iconColor="var(--brand-3)" label="Unmarked this week" count={12} />
        <NavItem size="sm" icon={Gem} iconColor="var(--brand-2)" label="IOL follow-ups" count={9} />
        <NavItem size="sm" icon={CircleDollarSign} iconColor="color-mix(in srgb, var(--primary) 55%, var(--foreground))" label="ICL quotes > $5K" count={6} />
      </NavGroup>
      <NavGroup label="Counselors">
        {['Alban Hounkpè', 'Lionel Bankolé', 'Prisca Assogba', 'Adjoa Lalèyè'].map((n, i) => (
          <button key={n} className="flex h-8 items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] text-foreground/78 hover:bg-surface-2 hover:text-foreground">
            <Avatar name={n} size={20} variant="photo" />
            <span className="flex-1 truncate text-left">{n}</span>
            <span className="size-1.5 rounded-full" style={{ background: ['var(--brand-3)', 'var(--brand-2)', 'color-mix(in srgb, var(--primary) 45%, var(--brand-3))', 'var(--destructive)'][i] }} />
          </button>
        ))}
      </NavGroup>
    </Sidebar>
  )
}

/* ------------------------------------------------------------------ */
/*  Page header + tabs                                                */
/* ------------------------------------------------------------------ */

function Header() {
  return (
    <div className="-mx-6 -mt-6 mb-1 @7xl/app:-mx-7 @7xl/app:-mt-7">
      <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 @7xl/app:px-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-lg bg-surface-3 text-foreground/78 ring-1 ring-border">
              <Eye size={15} strokeWidth={2.1} />
            </span>
            <h1 className="truncate text-[18px] font-semibold tracking-[-0.02em]">Insights &amp; analytics</h1>
          </div>
          <p className="mt-1.5 truncate text-[14px] text-muted-foreground">Conversion at Dr. Adjovi's practice, and where to coach next.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button size="md" icon={CalendarDays}>All time</Button>
          <Button size="md" icon={ListFilter}>Filter</Button>
        </div>
      </div>
      <Tabs
        className="px-6 @7xl/app:px-7"
        items={[
          { id: 'overview', label: 'Overview', icon: ChartColumn },
          { id: 'procedures', label: 'Procedures', icon: Eye },
          { id: 'counselors', label: 'Counselors', icon: Users, count: 4 },
          { id: 'premium', label: 'Premium handoff', icon: Gem },
          { id: 'revenue', label: 'Revenue', icon: CircleDollarSign },
        ]}
      />
    </div>
  )
}
