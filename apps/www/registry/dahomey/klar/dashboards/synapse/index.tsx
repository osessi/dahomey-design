/**
 * Klar, dashboards/synapse/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react'
import {
  Activity,
  BellRing,
  Boxes,
  CircleHelp,
  Copy,
  Download,
  FlaskConical,
  KeyRound,
  Plus,
  ScrollText,
  Settings,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { AppFrame, Body, Content, LogoTile, MainPanel, Rail, RailDivider, RailItem, TopBar } from '../../shell/shell'
import { Avatar, Button, SelectButton, StatusDot } from '../../ui/primitives'
import { Card, CardHeader, Segmented } from '../../ui/layout'
import { cn } from '../../lib/cn'
import { fmt } from '../../lib/format'
import { EvalRadar, radarColors } from './EvalRadar'
import { LatencyFan } from './LatencyFan'
import { LiveTraces } from './LiveTraces'
import { CostTable, KeyQuotas, KpiStrip, UsageHeatmap } from './panels'
import { Streamgraph } from './Streamgraph'
import { TraceWaterfall } from './TraceWaterfall'
import { MONO, SLO, models, serviceColor, tokens, trace } from './data'

export default function Synapse() {
  return (
    <AppFrame>
      <SynapseRail />
      <MainPanel>
        <TopBar
          className="@5xl/app:grid-cols-[1fr_auto]"
          left={<TopNav />}
          right={
            <>
              <SelectButton size="sm" className="hidden @5xl/app:inline-flex">
                <span className="flex items-center gap-2">
                  <StatusDot tone="green" /> Production
                </span>
              </SelectButton>
              <Segmented items={['1h', '24h', '7d', '30d']} value="24h" className="hidden @4xl/app:inline-flex" />
              <span className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-surface-1 px-3 text-[12.5px] font-medium">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-brand-3 opacity-60" />
                  <span className="relative size-2 rounded-full bg-brand-3" />
                </span>
                Live
              </span>
            </>
          }
        />
        <Body>
          <Content inner="gap-5">
            <Header />
            <KpiStrip />
            <TokenCard />
            <div className="grid gap-5 @6xl/app:grid-cols-[1.45fr_1fr]">
              <LatencyCard />
              <EvalCard />
            </div>
            <TraceCard />
            <div className="grid gap-5 @6xl/app:grid-cols-[1.5fr_1fr]">
              <Card className="p-5">
                <CardHeader
                  title="Cost by model"
                  subtitle="Month to date · blended input + output pricing"
                  action={<span className="klar-num text-[13px] text-muted-foreground">{fmt.usd(38_420)}</span>}
                />
                <div className="mt-3">
                  <CostTable />
                </div>
              </Card>
              <Card className="p-5">
                <CardHeader
                  title="Rate limits by key"
                  subtitle="Tokens per minute, peak of last hour"
                  action={<Button size="xs" icon={KeyRound}>Manage keys</Button>}
                />
                <div className="mt-4">
                  <KeyQuotas />
                </div>
              </Card>
            </div>
            <Card className="p-5">
              <CardHeader
                title="Usage by product"
                subtitle="Tokens per product and model family, last 24h · hover a cell for its share"
                action={<SelectButton>All products</SelectButton>}
              />
              <div className="mt-4">
                <UsageHeatmap />
              </div>
            </Card>
          </Content>
          <LiveTraces selected={trace.id} />
        </Body>
      </MainPanel>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */

function SynapseMark() {
  return (
    <LogoTile from="var(--brand-2)" to="var(--brand-2)" size={40}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M6 7.5 12 4l6 3.5M6 7.5v9L12 20l6-3.5v-9M12 4v6.2M6 7.5l6 2.7 6-2.7M12 10.2V20" stroke="#fff" strokeOpacity=".45" strokeWidth="1.1" />
        <circle cx="12" cy="10.2" r="2.4" fill="#fff" />
        <circle cx="6" cy="7.5" r="1.5" fill="#fff" />
        <circle cx="18" cy="7.5" r="1.5" fill="#fff" />
        <circle cx="12" cy="20" r="1.5" fill="#fff" />
        <circle cx="6" cy="16.5" r="1.1" fill="#fff" fillOpacity=".8" />
        <circle cx="18" cy="16.5" r="1.1" fill="#fff" fillOpacity=".8" />
      </svg>
    </LogoTile>
  )
}

function SynapseRail() {
  return (
    <Rail
      logo={<SynapseMark />}
      footer={
        <>
          <RailItem icon={CircleHelp} label="Help" />
          <RailItem icon={BellRing} label="Alerts" dot />
          <span className="mt-2">
            <Avatar name="Hermine Gbaguidi" variant="photo" size={32} />
          </span>
        </>
      }
    >
      <RailItem icon={Activity} label="Overview" active tone="var(--primary)" />
      <RailItem icon={ScrollText} label="Logs" />
      <RailItem icon={Boxes} label="Models" />
      <RailItem icon={FlaskConical} label="Evals" />
      <RailDivider />
      <RailItem icon={Wallet} label="Budgets" />
      <RailItem icon={ShieldCheck} label="Guardrails" />
      <RailItem icon={Settings} label="Settings" />
    </Rail>
  )
}

const nav = ['Overview', 'Requests', 'Models', 'Evals', 'Budgets', 'Keys']

function TopNav() {
  const [active, setActive] = useState('Overview')
  return (
    <nav aria-label="Primary" className="flex min-w-0 items-center gap-1">
      <span className="mr-3 hidden items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] @4xl/app:flex">
        Synapse
        <span className="rounded-[5px] border border-border px-1 text-[10px] font-medium text-muted-foreground" style={{ fontFamily: MONO }}>
          kestrel
        </span>
      </span>
      <span className="mr-2 hidden h-5 w-px bg-input @4xl/app:block" />
      <div className="flex min-w-0 items-center gap-0.5 overflow-hidden">
        {nav.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setActive(n)}
            aria-current={active === n ? 'page' : undefined}
            className={cn(
              'relative h-8 shrink-0 rounded-lg px-3 text-[13.5px] font-medium transition-colors',
              active === n ? 'bg-surface-3 text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {n}
            {active === n && <span className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-primary" />}
          </button>
        ))}
      </div>
    </nav>
  )
}

function Header() {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-muted-foreground uppercase" style={{ fontFamily: MONO }}>
          <span>prod-us-east</span>
          <span className="text-muted-foreground/60">/</span>
          <span>6 products</span>
          <span className="text-muted-foreground/60">/</span>
          <span>5 model families</span>
        </div>
        <h1 className="mt-1.5 text-[26px] font-semibold tracking-[-0.03em] text-foreground">Model operations</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="mr-2 hidden text-[12px] text-muted-foreground @6xl/app:inline" style={{ fontFamily: MONO }}>
          synced 12s ago
        </span>
        <Button icon={Download}>Export</Button>
        <Button variant="accent" icon={Plus}>New alert</Button>
      </div>
    </div>
  )
}

function TokenCard() {
  const [focus, setFocus] = useState<string | null>(null)
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CardHeader title="Token volume by model family" subtitle="Half-hourly buckets, last 24h · stream width is tokens" />
        <div className="flex flex-wrap gap-1.5">
          {models.map((m) => {
            const total = tokens[m.id].reduce((a, b) => a + b, 0)
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={focus === m.id}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(m.id)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setFocus(null)}
                onPointerDown={() => setFocus(m.id)}
                onFocus={() => setFocus(m.id)}
                onBlur={() => setFocus(null)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-2 py-1 text-left transition-all',
                  focus === m.id ? 'border-input bg-surface-3' : 'border-border bg-surface-2',
                  focus && focus !== m.id && 'opacity-50',
                )}
              >
                <span className="h-6 w-1 rounded-full" style={{ background: m.color }} />
                <span>
                  <span className="block text-[11px] leading-tight text-foreground/78" style={{ fontFamily: MONO }}>
                    {m.label}
                  </span>
                  <span className="klar-num block text-[12.5px] leading-tight font-semibold text-foreground">
                    {fmt.short(total)}
                    <span className="ml-1 text-[10.5px] font-normal text-muted-foreground">{Math.round(m.share * 100)}%</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="mt-5">
        <Streamgraph height={292} focus={focus} onFocus={setFocus} />
      </div>
    </Card>
  )
}

function LatencyCard() {
  return (
    <Card className="p-5">
      <CardHeader
        title="Latency percentiles"
        subtitle="End-to-end, all routes · 15-minute buckets"
        action={<Segmented size="xs" items={['All', 'Chat', 'Embed', 'Vision']} />}
      />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-foreground/78" style={{ fontFamily: MONO }}>
        <span className="flex items-center gap-1.5">
          <span className="h-[2px] w-3.5 rounded-full bg-foreground" /> p50
        </span>
        {[
          ['p50–75', 62],
          ['p75–90', 38],
          ['p90–99', 20],
        ].map(([l, o]) => (
          <span key={l} className="flex items-center gap-1.5">
            <span className="h-2.5 w-3.5 rounded-[2px]" style={{ background: `color-mix(in oklab, var(--primary) ${o}%, transparent)` }} />
            {l}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 border-t border-dashed border-[color-mix(in_srgb,_var(--primary)_45%,_var(--brand-3))]" /> SLO {SLO}s
        </span>
        <span className="ml-auto text-muted-foreground">
          breach <b className="font-semibold text-destructive">38 min</b> · budget left <b className="font-semibold text-foreground">71%</b>
        </span>
      </div>
      <div className="mt-3">
        <LatencyFan height={300} />
      </div>
    </Card>
  )
}

function EvalCard() {
  return (
    <Card className="flex flex-col p-5">
      <CardHeader
        title="Eval scorecard"
        subtitle={
          <>
            <span style={{ fontFamily: MONO }}>atlas-large</span> v3.2 candidate vs v3.1 live
          </>
        }
        action={<Button size="xs">Open run</Button>}
      />
      <div className="mt-2 flex gap-4 text-[11px] text-foreground/78" style={{ fontFamily: MONO }}>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-3.5 rounded-[2px]" style={{ background: `color-mix(in oklab, ${radarColors.NEXT} 50%, transparent)`, border: `1px solid ${radarColors.NEXT}` }} />
          v3.2 · 1,240 cases
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 border-t-[1.5px] border-dashed" style={{ borderColor: radarColors.PREV }} />
          v3.1
        </span>
      </div>
      <div className="flex flex-1 items-center justify-center py-2">
        <EvalRadar size={262} />
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 px-3.5 py-2.5">
        <span className="text-[12.5px] text-foreground/78">
          <b className="font-semibold text-foreground">4 of 6 improved.</b> Format +12, faithfulness +6; latency and cost slip.
        </span>
        <Button size="xs" variant="primary" className="ml-auto">
          Promote
        </Button>
      </div>
    </Card>
  )
}

function TraceCard() {
  const legend = [
    ['gateway', 'Gateway'],
    ['auth', 'Auth'],
    ['retrieval', 'Retrieval'],
    ['rerank', 'Rerank'],
    ['model', 'Model'],
    ['guardrails', 'Guardrails'],
  ] as const
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em]">
            Request trace
            <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-3 px-1.5 py-0.5 text-[11.5px] font-medium text-foreground/78" style={{ fontFamily: MONO }}>
              {trace.id}
              <Copy size={11} className="text-muted-foreground" />
            </span>
          </h3>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {trace.product} · <span style={{ fontFamily: MONO }}>{trace.route}</span> · 14:32:07 UTC
          </p>
        </div>
        <div className="flex items-center gap-5" style={{ fontFamily: MONO }}>
          {[
            ['status', <span key="status" className="text-brand-3">{trace.status} OK</span>],
            ['duration', '1.41s'],
            ['tokens', `${fmt.int(trace.inTokens)} → ${trace.outTokens}`],
            ['cost', `$${trace.cost.toFixed(4)}`],
          ].map(([k, v], i) => (
            <span key={i} className="flex flex-col items-end">
              <span className="text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{k}</span>
              <span className="text-[13px] font-semibold text-foreground">{v}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-foreground/78" style={{ fontFamily: MONO }}>
        {legend.map(([k, l]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="size-2 rounded-[2px]" style={{ background: serviceColor[k] }} />
            {l}
          </span>
        ))}
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="flex h-2.5 items-center gap-[2px]">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-full w-px" style={{ background: serviceColor.model }} />
            ))}
          </span>
          streamed tokens
        </span>
      </div>
      <TraceWaterfall />
    </Card>
  )
}
