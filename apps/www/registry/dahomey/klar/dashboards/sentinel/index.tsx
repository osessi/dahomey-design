/**
 * Klar, dashboards/sentinel/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import { Bell, ChevronsUpDown, GitBranch, Layers, LayoutDashboard, Logs, RefreshCw, Rocket, Settings2, Siren, Target, Waypoints, Workflow } from 'lucide-react'
import { AppFrame, Body, Breadcrumb, Content, MainPanel, NavGroup, NavItem, Sidebar, TopBar } from '../../shell/shell'
import { Avatar, Button, IconButton, Kbd } from '../../ui/primitives'
import { Card, CardHeader, Segmented } from '../../ui/layout'
import { fmt } from '../../lib/format'
import { healthColor, internalServices } from './data'
import { HeatLegend, LatencyHeat } from './LatencyHeat'
import { DeploysCard, ErrorBudget, IncidentCard, KpiStrip, UptimeBoard } from './Panels'
import { Topology, TopologyLegend } from './Topology'

export default function Sentinel() {
  return (
    <AppFrame>
      <SentinelSidebar />
      <MainPanel>
        <TopBar
          left={
            <>
              <span className="hidden @7xl/app:block">
                <Breadcrumb items={['Ledgerline Pay', 'Production', 'Overview']} separator="›" />
              </span>
              <span className="@7xl/app:hidden">
                <Breadcrumb items={['Ledgerline Pay', 'Overview']} separator="›" />
              </span>
            </>
          }
          center={
            <label className="flex h-9 items-center gap-2.5 rounded-[10px] border border-border bg-surface-2 px-3 text-sm text-muted-foreground transition-colors hover:border-input">
              <Waypoints size={15} />
              <input placeholder="Search services, traces, logs…" className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground" />
              <Kbd>/</Kbd>
            </label>
          }
          right={
            <>
              <TimeRange />
              <span className="hidden h-8 items-center gap-2 rounded-full border border-border bg-surface-1 px-3 text-[12.5px] font-medium whitespace-nowrap text-foreground/78 @7xl/app:inline-flex">
                <RefreshCw size={13} className="text-primary" style={{ animation: 'spin 3s linear infinite' }} />
                Auto-refresh 30s
              </span>
              <IconButton icon={Bell} label="Notifications" dot />
              <IconButton icon={Settings2} label="Settings" />
            </>
          }
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        <Body>
          <Content inner="gap-6">
            <PageHead />
            <KpiStrip />
            <Card className="p-6">
              <CardHeader
                title="Latency distribution"
                subtitle="All services · requests per 2-min bucket by response time (log scale) · 08:30–14:30 UTC"
                action={<Segmented size="xs" items={['Requests', 'Errors', 'Slow traces']} />}
              />
              <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-3">
                <HeatLegend />
                <span className="text-[11.5px] text-muted-foreground">Hover a cell for bucket counts</span>
              </div>
              <LatencyHeat />
            </Card>
            <div className="grid gap-5 @6xl/app:grid-cols-[1.65fr_1fr]">
              <Card className="flex flex-col p-6">
                <CardHeader
                  title="Service topology"
                  subtitle="Live call graph · 5-min window · hover a service to trace its neighbours"
                  action={<Segmented size="xs" items={['eu-west-1', 'us-east-1', 'All']} />}
                />
                <div className="mt-4 flex-1">
                  <Topology />
                </div>
                <div className="mt-3 border-t border-border pt-4">
                  <TopologyLegend />
                </div>
              </Card>
              <ErrorBudget />
            </div>
            <div className="grid gap-5 @6xl/app:grid-cols-[1.4fr_1fr]">
              <div className="flex flex-col gap-5">
                <UptimeBoard />
                <DeploysCard />
              </div>
              <IncidentCard />
            </div>
          </Content>
        </Body>
      </MainPanel>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */

function SentinelMark({ size = 34 }: { size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[11px]"
      style={{ width: size, height: size, background: 'color-mix(in oklab, var(--primary) 80%, #fff)' }}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        <path d="M12 2.5 4.5 5.4v6.1c0 4.6 3.1 8.4 7.5 10 4.4-1.6 7.5-5.4 7.5-10V5.4z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" fill="rgba(255,255,255,.12)" />
        <path d="M7 12.6h2.6l1.4-3 2 5.6 1.5-2.6H17" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

function SentinelSidebar() {
  return (
    <Sidebar
      width={252}
      header={
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-2.5 px-1">
            <SentinelMark />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Sentinel</span>
          </div>
          <button className="mt-4 flex h-10 w-full items-center gap-2.5 rounded-[11px] border border-border bg-surface-1 px-3 text-left transition-colors hover:bg-surface-2">
            <span className="size-2 rounded-full bg-primary" style={{ animation: 'klar-pulse 2s ease-in-out infinite', color: 'var(--primary)' }} />
            <span className="flex-1">
              <span className="block text-[13.5px] leading-tight font-medium">Production</span>
              <span className="block text-[11px] leading-tight text-muted-foreground">eu-west-1 · us-east-1</span>
            </span>
            <ChevronsUpDown size={14} className="text-muted-foreground" />
          </button>
        </div>
      }
      footer={
        <div className="rounded-2xl border border-border bg-surface-1 p-3.5">
          <div className="flex items-center justify-between text-[11.5px] font-medium text-muted-foreground">
            On call now
            <span className="klar-num">until 18:00</span>
          </div>
          <div className="mt-2.5 flex items-center gap-2.5">
            <Avatar name="Florent Tossou" variant="photo" size={32} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-medium">Florent Tossou</div>
              <div className="text-[11.5px] text-muted-foreground">Payments SRE · primary</div>
            </div>
          </div>
          <Button size="xs" className="mt-3 w-full" icon={Siren}>Page on-call</Button>
        </div>
      }
    >
      <div className="mt-2 flex flex-col gap-0.5">
        <NavItem icon={LayoutDashboard} label="Overview" active />
        <NavItem icon={Layers} label="Services" count={8} />
        <NavItem icon={Workflow} label="Traces" />
        <NavItem icon={Logs} label="Logs" />
        <NavItem icon={Bell} label="Alerts" trailing={<span className="klar-num rounded-md bg-destructive/15 px-1.5 text-[11px] font-semibold text-destructive">3</span>} />
        <NavItem icon={Siren} label="Incidents" trailing={<span className="klar-num rounded-md bg-destructive px-1.5 text-[11px] font-semibold text-white">1</span>} />
        <NavItem icon={Target} label="SLOs" />
        <NavItem icon={Rocket} label="Deploys" />
      </div>
      <NavGroup label="Services">
        {internalServices.map((s) => (
          <NavItem
            key={s.id}
            size="sm"
            label={<span className="font-mono text-[12.5px]">{s.name}</span>}
            trailing={
              <span className="flex items-center gap-2">
                <span className="klar-num text-[11px] text-muted-foreground/60">{fmt.short(s.rps)}</span>
                <span
                  className="size-[7px] rounded-full"
                  style={{ background: healthColor[s.health], boxShadow: s.health !== 'ok' ? `0 0 0 3px color-mix(in oklab, ${healthColor[s.health]} 22%, transparent)` : undefined }}
                />
              </span>
            }
          />
        ))}
      </NavGroup>
      <NavGroup label="Saved views" defaultOpen>
        <NavItem size="sm" icon={GitBranch} label="Checkout path" />
        <NavItem size="sm" icon={GitBranch} label="EU card auth" />
      </NavGroup>
    </Sidebar>
  )
}

function PageHead() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em]">Service health</h1>
          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]/12 px-2.5 text-[12px] font-medium text-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]">
            <span className="size-1.5 rounded-full bg-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]" /> 1 service degraded
          </span>
        </div>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Ledgerline Pay · 8 services · <span className="klar-num text-foreground/78">961M</span> requests today · last scrape 14:30:12 UTC
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button icon={Rocket}>Mark deploy</Button>
        <Button variant="accent" icon={Siren}>Declare incident</Button>
      </div>
    </div>
  )
}

function TimeRange() {
  const [v, setV] = useState('6h')
  return <Segmented size="xs" value={v} onChange={setV} items={['1h', '6h', '24h', '7d']} className="hidden @4xl/app:inline-flex" />
}
