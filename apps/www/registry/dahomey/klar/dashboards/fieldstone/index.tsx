/**
 * Klar, dashboards/fieldstone/index.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bell, CalendarDays, ChevronDown, CircleHelp, Download, Store } from 'lucide-react'
import { AppFrame } from '../../shell/shell'
import { Avatar, Button, IconButton, SearchField, SelectButton, StatusDot } from '../../ui/primitives'
import { cn } from '../../lib/cn'
import { KpiRow } from './Kpis'
import { RadialClock } from './RadialClock'
import { ProductGrid } from './ProductGrid'
import { HexMap } from './HexMap'
import { FunnelStairs } from './FunnelStairs'
import { ChannelMix, RecentOrders } from './Orders'

export default function Fieldstone() {
  return (
    <AppFrame className="flex-col">
      <AppHeader />
      <section className="klar-scroll-thin min-h-0 flex-1 overflow-y-auto bg-surface-1">
        <div className="mx-auto flex max-w-[1680px] flex-col gap-5 px-5 pt-6 pb-8 @5xl/app:px-8">
          <PageHeader />
          <KpiRow />
          <div className="grid gap-5 @6xl/app:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
            <RadialClock />
            <ProductGrid />
          </div>
          <div className="grid gap-5 @6xl/app:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <HexMap />
            <FunnelStairs />
          </div>
          <div className="grid gap-5 @6xl/app:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <RecentOrders />
            <ChannelMix />
          </div>
        </div>
      </section>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */

/** Fieldstone mark: three stacked river stones. */
function StoneMark() {
  return (
    <span className="grid size-9 place-items-center rounded-[11px] bg-[var(--brand-3)]">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <ellipse cx="12" cy="18.6" rx="8.6" ry="3" fill="#fff" />
        <ellipse cx="11.2" cy="12.9" rx="6.2" ry="2.6" fill="#fff" fillOpacity=".82" />
        <ellipse cx="12.6" cy="7.6" rx="4" ry="2.2" fill="#fff" fillOpacity=".64" />
        <circle cx="13.4" cy="3.3" r="1.25" fill="#fff" fillOpacity=".5" />
      </svg>
    </span>
  )
}

const nav = ['Overview', 'Orders', 'Products', 'Customers', 'Marketing', 'Analytics']

function AppHeader() {
  return (
    <header className="flex h-[68px] shrink-0 items-center gap-6 border-b border-border bg-background px-5 @5xl/app:px-6">
      <span className="flex items-center gap-2.5">
        <StoneMark />
        <span className="text-[17px] font-semibold tracking-[-0.03em]">Fieldstone</span>
      </span>
      <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full border border-border bg-surface-2 p-1 @4xl/app:flex">
        {nav.map((n, i) => (
          <button
            key={n}
            type="button"
            aria-current={i === 0 ? 'page' : undefined}
            className={cn(
              'relative h-8 rounded-full px-3.5 text-[13.5px] font-medium transition-colors',
              i === 0 ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-surface-3 hover:text-foreground',
              i > 3 && 'hidden @6xl/app:block',
            )}
          >
            {n}
            {n === 'Orders' && <span className="klar-num ml-1.5 rounded-full bg-primary px-1.5 py-px text-[10px] font-semibold text-primary-foreground">12</span>}
          </button>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <SearchField placeholder="Search orders, products…" className="hidden w-72 @7xl/app:flex" />
        <IconButton icon={CircleHelp} label="Help" className="hidden @5xl/app:inline-flex" />
        <IconButton icon={Bell} label="Notifications" dot />
        <button
          type="button"
          className="flex h-9 items-center gap-2 rounded-[10px] border border-input bg-surface-1 pr-2.5 pl-1.5 text-[13px] font-medium hover:bg-surface-2"
        >
          <span className="grid size-6 place-items-center rounded-md bg-primary/12 text-primary">
            <Store size={14} />
          </span>
          fieldstone.co
          <StatusDot tone="green" />
          <ChevronDown size={14} className="text-muted-foreground" />
        </button>
        <Avatar name="Honorine Adanlé" variant="photo" size={34} className="ml-1" />
      </div>
    </header>
  )
}

function PageHeader() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.03em]">Good afternoon, Honorine</h1>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[14px] text-muted-foreground">
          Thursday, November 26
          <span className="text-muted-foreground/60">·</span>
          <span className="flex items-center gap-1.5">
            <StatusDot tone="green" pulse /> 38 shoppers on the store right now
          </span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-[10px] border border-input bg-surface-1">
          <button type="button" className="flex h-8 items-center gap-1.5 border-r border-border px-3 text-[13px] font-medium">
            <CalendarDays size={14} className="text-muted-foreground" /> Today <ChevronDown size={13} className="text-muted-foreground" />
          </button>
          <button type="button" className="flex h-8 items-center gap-1.5 px-3 text-[13px] text-foreground/78">
            vs. last Thursday <ChevronDown size={13} className="text-muted-foreground" />
          </button>
        </div>
        <SelectButton size="sm" className="hidden @5xl/app:inline-flex">All channels</SelectButton>
        <Button variant="accent" icon={Download}>Export</Button>
      </div>
    </div>
  )
}
