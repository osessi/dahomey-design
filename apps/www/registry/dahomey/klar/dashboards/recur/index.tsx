/**
 * Klar, dashboards/recur/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  BellRing,
  BookmarkCheck,
  CalendarDays,
  ChartNoAxesCombined,
  CircleHelp,
  CreditCard,
  Download,
  Filter,
  Gauge,
  Grid3x3,
  Layers,
  LayoutDashboard,
  LineChart,
  MoreHorizontal,
  PanelLeft,
  Receipt,
  RefreshCw,
  Settings2,
  Share2,
  TrendingUp,
  Users,
  Workflow,
} from 'lucide-react'
import { AppFrame, Body, Breadcrumb, Content, LogoTile, MainPanel, NavGroup, NavItem, Rail, RailDivider, RailItem, Sidebar, TopBar } from '../../shell/shell'
import { Avatar, AvatarStack, Badge, Button, IconButton, SearchField, SelectButton, StatusDot } from '../../ui/primitives'
import { Card, CardHeader, Segmented } from '../../ui/layout'
import { CohortRamp, CohortTriangle, RetentionCurves } from './CohortTriangle'
import { cohortAverage } from './data'
import { KpiStrip } from './Kpis'
import { MrrBridge } from './MrrBridge'
import { MrrGrowth } from './MrrGrowth'
import { AccountsTable, PlanMix } from './Panels'
import { PlanFlow } from './PlanFlow'

export default function Recur() {
  return (
    <AppFrame>
      <RecurRail />
      <MainPanel>
        <TopBar
          left={<Breadcrumb items={['Revenue', 'Overview']} />}
          center={<SearchField placeholder="Search accounts, plans, invoices" />}
          right={
            <>
              <SelectButton size="sm" icon={CalendarDays} className="hidden @4xl/app:inline-flex">
                Nov 2026
              </SelectButton>
              <Button icon={Download} className="hidden @6xl/app:inline-flex">
                Export
              </Button>
              <Button variant="accent" icon={Share2}>
                Share report
              </Button>
            </>
          }
        />
        <Body>
          <RecurSidebar />
          <Content inner="gap-6 @container/rc">
            <PageHead />
            <KpiStrip />

            <div className="grid gap-5 @6xl/rc:grid-cols-[1.72fr_1fr]">
              <BridgeCard />
              <Card className="flex flex-col p-6">
                <CardHeader
                  title="Plan mix"
                  subtitle="Share of November MRR by plan"
                  action={<IconButton icon={MoreHorizontal} label="Plan mix options" size="xs" />}
                />
                <PlanMix />
              </Card>
            </div>

            <div className="grid gap-5 @5xl/rc:grid-cols-2">
              <Card className="p-6">
                <CardHeader
                  title="MRR growth"
                  subtitle="Last 12 months · gained vs. lost below"
                  action={<Segmented size="xs" items={['12M', '6M', 'YTD']} />}
                />
                <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="klar-num text-[30px] leading-none font-medium tracking-[-0.04em]">+51.7%</span>
                    <span className="text-[13.5px] text-muted-foreground">since Dec 2025</span>
                  </div>
                  <div className="ml-auto flex items-center gap-4 text-[12px] text-foreground/78">
                    <Key color="var(--primary)" line>
                      MRR
                    </Key>
                    <Key color="color-mix(in oklab, var(--primary) 78%, var(--surface-1))">Gained</Key>
                    <Key color="color-mix(in oklab, var(--destructive) 70%, var(--surface-1))">Lost</Key>
                  </div>
                </div>
                <MrrGrowth className="mt-4" height={348} />
              </Card>

              <Card className="p-6">
                <CardHeader
                  title="Plan flow"
                  subtitle="Where October’s $451.9K MRR sits in November"
                  action={<Badge tone="accent">389 accounts</Badge>}
                />
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <FlowStat tone="var(--brand-3)" label="Upgrades" value="$24.1K" sub="25 accounts" />
                  <FlowStat tone="color-mix(in srgb, var(--primary) 45%, var(--brand-3))" label="Downgrades" value="$8.1K" sub="10 accounts" />
                  <FlowStat tone="var(--destructive)" label="Churned" value="$11.7K" sub="7 accounts" />
                </div>
                <div className="mt-5 flex justify-between px-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  <span>October plan</span>
                  <span>November plan</span>
                </div>
                <PlanFlow className="mt-2" height={262} />
              </Card>
            </div>

            <CohortCard />

            <Card className="p-6">
              <CardHeader
                title="Top accounts"
                subtitle="Ranked by MRR · 6 of 22 Enterprise and Scale accounts"
                action={
                  <>
                    <Segmented size="xs" items={['By MRR', 'Renewing soon', 'At risk']} />
                    <Button size="xs" variant="ghost">
                      View all
                    </Button>
                  </>
                }
              />
              <div className="mt-4">
                <AccountsTable />
              </div>
            </Card>
          </Content>
        </Body>
      </MainPanel>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */

function RecurLogo() {
  return (
    <LogoTile from="var(--brand-2)" to="var(--brand-2)" size={40}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <g>
          <path d="M5.42 9.61A7 7 0 0 1 18.06 8.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path d="M20.1 7.3 16.1 9.7 19.5 10.9Z" fill="#fff" />
        </g>
        <g transform="rotate(180 12 12)" opacity="0.72">
          <path d="M5.42 9.61A7 7 0 0 1 18.06 8.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <path d="M20.1 7.3 16.1 9.7 19.5 10.9Z" fill="#fff" />
        </g>
        <circle cx="12" cy="12" r="2" fill="#fff" />
      </svg>
    </LogoTile>
  )
}

function RecurRail() {
  return (
    <Rail
      logo={<RecurLogo />}
      footer={
        <>
          <RailItem icon={CircleHelp} label="Help" />
          <RailItem icon={BellRing} label="Notifications" dot />
          <span className="mt-2">
            <Avatar name="Théo Adjovi" variant="photo" size={34} />
          </span>
        </>
      }
    >
      <RailItem icon={ChartNoAxesCombined} label="Revenue" active tone="var(--primary)" />
      <RailItem icon={Users} label="Customers" />
      <RailItem icon={Receipt} label="Invoices" />
      <RailItem icon={CreditCard} label="Billing" />
      <RailDivider />
      <RailItem icon={Workflow} label="Automations" />
      <RailItem icon={Settings2} label="Settings" />
    </Rail>
  )
}

function RecurSidebar() {
  return (
    <Sidebar
      width={236}
      className="border-r border-border"
      header={
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <span className="text-[16px] font-semibold tracking-[-0.015em]">Revenue</span>
          <IconButton icon={PanelLeft} label="Collapse sidebar" size="xs" />
        </div>
      }
      footer={
        <div className="rounded-2xl border border-border bg-surface-2 p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13.5px] font-medium">
              <BookmarkCheck size={15} className="text-primary" />
              November close
            </span>
            <span className="klar-num text-[12px] font-semibold">87%</span>
          </div>
          <div className="mt-3 flex h-1.5 gap-[3px]">
            {Array.from({ length: 15 }, (_, i) => (
              <span key={i} className="flex-1 rounded-full" style={{ background: i < 13 ? 'var(--primary)' : 'var(--surface-3)' }} />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[12.5px]">
            <span className="text-muted-foreground">41 invoices left</span>
            <button className="font-semibold text-primary">Review</button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-0.5">
        <NavItem icon={LayoutDashboard} label="Overview" active />
        <NavItem icon={LineChart} label="MRR" />
        <NavItem icon={Users} label="Customers" count={389} />
        <NavItem icon={Grid3x3} label="Cohorts" />
        <NavItem icon={Layers} label="Plans" count={4} />
        <NavItem icon={TrendingUp} label="Forecast" />
      </div>
      <NavGroup label="Saved views">
        <NavItem icon={Dot('var(--primary)')} label="Enterprise renewals" count={5} />
        <NavItem icon={Dot('var(--brand-3)')} label="Expansion leads" count={18} />
        <NavItem icon={Dot('var(--destructive)')} label="Churn risk" count={9} />
        <NavItem icon={Dot('color-mix(in srgb, var(--primary) 45%, var(--brand-3))')} label="Failed payments" count={4} />
      </NavGroup>
      <NavGroup label="Sources" collapsible={false}>
        <NavItem icon={RefreshCw} label="Billing sync" trailing={<StatusDot tone="green" pulse />} />
        <NavItem icon={Gauge} label="Metric definitions" />
      </NavGroup>
    </Sidebar>
  )
}

/** Tiny coloured-dot "icon" so NavItem keeps its layout. */
function Dot(color: string) {
  const C = ({ className }: { className?: string }) => (
    <span className={className} style={{ width: 17, display: 'grid', placeItems: 'center' }}>
      <span style={{ width: 8, height: 8, borderRadius: 3, background: color }} />
    </span>
  )
  return C as unknown as typeof LineChart
}

/* ------------------------------------------------------------------ */

function PageHead() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em]">Revenue overview</h1>
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-border bg-surface-1 px-2 text-[11.5px] font-medium text-foreground/78">
            <StatusDot tone="green" pulse /> Synced 4 min ago
          </span>
        </div>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Fieldnote subscription revenue for November 2026 · books close Dec 4
        </p>
      </div>
      <div className="flex items-center gap-2">
        <AvatarStack names={['Théo Adjovi', 'Coffi Bankolé', 'Nafi Dossou', 'Zinsou Affo', 'Adjoa Oké']} size={26} variant="photo" max={3} />
        <Segmented size="xs" items={['MRR', 'ARR']} />
        <Button size="xs" icon={Filter}>
          All segments
        </Button>
      </div>
    </div>
  )
}

function BridgeCard() {
  return (
    <Card className="p-6">
      <CardHeader
        title="MRR bridge"
        subtitle="October close → November close, by movement type"
        action={<Segmented size="xs" items={['Month', 'Quarter', 'Year']} />}
      />
      <div className="mt-5 flex flex-wrap items-end gap-x-7 gap-y-3">
        <div className="flex items-baseline gap-2">
          <span className="klar-num text-[34px] leading-none font-medium tracking-[-0.04em] text-brand-3">+$30.7K</span>
          <span className="text-[13.5px] text-muted-foreground">net new MRR</span>
        </div>
        <div className="flex gap-6">
          <MiniStat label="Quick ratio" value="2.57" />
          <MiniStat label="Gross MRR churn" value="4.3%" />
          <MiniStat label="Expansion share" value="39%" />
        </div>
      </div>
      <MrrBridge className="mt-5" height={304} />
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3.5 text-[12px] text-foreground/78">
        <Key color="var(--brand-3)">New, expansion, reactivation</Key>
        <Key color="var(--destructive)">Contraction, churn</Key>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] border border-primary/50" style={{ backgroundImage: 'repeating-linear-gradient(-45deg, color-mix(in oklab, var(--primary) 55%, transparent) 0 1.5px, transparent 1.5px 4px)' }} />
          Opening & closing MRR
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-muted-foreground">
          <span className="font-semibold text-muted-foreground/60">≈</span>
          Axis starts at $420K
        </span>
      </div>
    </Card>
  )
}

function CohortCard() {
  return (
    <Card className="p-6">
      <CardHeader
        title="Cohort retention"
        subtitle="Net MRR retained by signup month, as % of month-0 MRR"
        action={
          <>
            <CohortRamp />
            <Segmented size="xs" items={['Revenue', 'Logos']} className="ml-2" />
          </>
        }
      />
      <div className="mt-7 grid gap-8 @6xl/rc:grid-cols-[1fr_250px]">
        <CohortTriangle />
        <div className="flex flex-col gap-5 @6xl/rc:border-l @6xl/rc:border-border @6xl/rc:pl-7">
          <div>
            <div className="text-[12.5px] text-muted-foreground">Average at month 11</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="klar-num text-[34px] leading-none font-medium tracking-[-0.04em]">{cohortAverage[11]}%</span>
              <span className="text-[13px] text-brand-3">net expansion</span>
            </div>
          </div>
          <RetentionCurves />
          <div className="flex flex-col gap-2.5 text-[12.5px]">
            <Legendish color="var(--primary)" label="Average" value={`M6 ${cohortAverage[6]}%`} />
            <Legendish color="color-mix(in oklab, var(--primary) 50%, transparent)" dashed label="Best · Jun 26" value="+5 pts" />
            <Legendish color="color-mix(in srgb, var(--muted-foreground) 60%, transparent)" label="Weakest · May 26" value="−5 pts" />
          </div>
          <p className="rounded-xl bg-surface-2 p-3 text-[12.5px] leading-relaxed text-foreground/78 ring-1 ring-border">
            Cohorts recover their month-0 MRR by <b className="font-semibold text-foreground">month 6</b> on average, driven by seat
            expansion in research teams.
          </p>
        </div>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */

function Key({ color, children, line }: { color: string; children: React.ReactNode; line?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={line ? 'h-[3px] w-3.5 rounded-full' : 'size-2.5 rounded-[3px]'} style={{ background: color }} />
      {children}
    </span>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l border-border pl-3">
      <div className="text-[11.5px] text-muted-foreground">{label}</div>
      <div className="klar-num text-[15px] font-semibold">{value}</div>
    </div>
  )
}

function FlowStat({ tone, label, value, sub }: { tone: string; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[12px] text-foreground/78">
        <span className="h-2.5 w-1 rounded-full" style={{ background: tone }} />
        {label}
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="klar-num text-[17px] font-semibold tracking-[-0.02em]">{value}</span>
        <span className="truncate text-[11.5px] text-muted-foreground">{sub}</span>
      </div>
    </div>
  )
}

function Legendish({ color, label, value, dashed }: { color: string; label: string; value: string; dashed?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-foreground/78">
        <span
          className="h-0 w-4"
          style={{ borderTop: `2px ${dashed ? 'dashed' : 'solid'} ${color}` }}
        />
        {label}
      </span>
      <span className="klar-num font-medium text-foreground">{value}</span>
    </div>
  )
}
