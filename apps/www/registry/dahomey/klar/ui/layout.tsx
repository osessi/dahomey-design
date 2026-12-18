/**
 * Klar, ui/layout.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Info } from 'lucide-react'
import { cn } from '../lib/cn'
import { IconTile, type Tone } from './primitives'

/* ------------------------------------------------------------------ */
/*  Card                                                              */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  className,
  padded = true,
  as: As = 'section',
}: {
  children: ReactNode
  className?: string
  padded?: boolean
  as?: 'section' | 'div' | 'article'
}) {
  return (
    <As
      className={cn(
        'relative min-w-0 rounded-2xl border border-border bg-surface-1',
        padded && 'p-5',
        className,
      )}
    >
      {children}
    </As>
  )
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {icon}
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
          {subtitle && <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  )
}

/** Section title sitting directly on the panel, e.g. "Overview", "Workload". */
export function SectionTitle({
  children,
  action,
  className,
}: {
  children: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-foreground">{children}</h2>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Stat card: label, glyph, big number, delta, dotted texture        */
/* ------------------------------------------------------------------ */

export function StatCard({
  label,
  value,
  unit,
  footer,
  icon,
  tone = 'blue',
  iconVariant = 'glyph',
  info = true,
  className,
  children,
}: {
  label: ReactNode
  value: ReactNode
  unit?: ReactNode
  footer?: ReactNode
  icon?: LucideIcon
  tone?: Tone
  iconVariant?: 'solid' | 'soft' | 'glyph'
  info?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <Card className={cn('overflow-hidden', className)} padded={false}>
      <div
        aria-hidden
        className="klar-dot-grid pointer-events-none absolute inset-y-0 right-0 w-1/2"
        style={{
          maskImage: 'radial-gradient(80% 70% at 85% 35%, #000 10%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(80% 70% at 85% 35%, #000 10%, transparent 75%)',
        }}
      />
      <div className="relative flex h-full flex-col p-[18px]">
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-[13.5px] text-foreground/78">
            <span className="truncate">{label}</span>
            {info && <Info size={14} className="shrink-0 text-muted-foreground/60" />}
          </span>
          {icon && (
            <IconTile
              icon={icon}
              tone={tone}
              variant={iconVariant}
              size={iconVariant === 'glyph' ? 22 : 26}
              rounded={iconVariant === 'glyph' ? 'lg' : 'full'}
            />
          )}
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="klar-num text-[34px] leading-none font-medium tracking-[-0.035em] text-foreground">
            {value}
          </span>
          {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
        </div>
        {footer && <div className="mt-3">{footer}</div>}
        {children}
      </div>
    </Card>
  )
}

/** Big number with trailing muted label: "240h Team capacity". */
export function Metric({
  value,
  label,
  size = 'lg',
  className,
}: {
  value: ReactNode
  label?: ReactNode
  size?: 'md' | 'lg' | 'xl'
  className?: string
}) {
  const s = size === 'xl' ? 'text-[52px]' : size === 'lg' ? 'text-[42px]' : 'text-[30px]'
  return (
    <div className={cn('flex items-baseline gap-2.5', className)}>
      <span className={cn('klar-num leading-none font-medium tracking-[-0.04em] text-foreground', s)}>
        {value}
      </span>
      {label && <span className="text-[15px] text-muted-foreground">{label}</span>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Tabs                                                              */
/* ------------------------------------------------------------------ */

export interface TabItem {
  id: string
  label: string
  icon?: LucideIcon
  count?: number
}

/** Underline tabs used directly under page headers. */
export function Tabs({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem[]
  value?: string
  onChange?: (id: string) => void
  className?: string
}) {
  const [inner, setInner] = useState(items[0]?.id)
  const active = value ?? inner
  return (
    <div role="tablist" className={cn('flex items-center gap-6 border-b border-border', className)}>
      {items.map((t) => {
        const on = t.id === active
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={on}
            onClick={() => (onChange ? onChange(t.id) : setInner(t.id))}
            className={cn(
              'relative -mb-px flex h-11 items-center gap-2 border-b-2 text-sm font-medium transition-colors',
              on ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground/78',
            )}
          >
            {t.icon && <t.icon size={15} strokeWidth={2} className={on ? '' : 'opacity-80'} />}
            {t.label}
            {t.count != null && (
              <span className="klar-num rounded-md bg-surface-3 px-1.5 text-[11px] text-foreground/78">
                {t.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Pill segmented control: "All · Mentions · Comments". */
export function Segmented({
  items,
  value,
  onChange,
  size = 'sm',
  className,
}: {
  items: (string | { id: string; label: ReactNode; icon?: LucideIcon })[]
  value?: string
  onChange?: (id: string) => void
  size?: 'xs' | 'sm'
  className?: string
}) {
  const norm = items.map((i) => (typeof i === 'string' ? { id: i, label: i } : i))
  const [inner, setInner] = useState(norm[0]?.id)
  const active = value ?? inner
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-[10px] border border-border bg-surface-2 p-0.5',
        className,
      )}
    >
      {norm.map((it) => {
        const on = it.id === active
        const Icon = 'icon' in it ? it.icon : undefined
        return (
          <button
            key={it.id}
            role="tab"
            aria-selected={on}
            onClick={() => (onChange ? onChange(it.id) : setInner(it.id))}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg font-medium transition-all',
              size === 'xs' ? 'h-6 px-2 text-[11.5px]' : 'h-7 px-2.5 text-[12.5px]',
              on
                ? 'bg-surface-1 text-foreground ring-1 ring-border'
                : 'text-muted-foreground hover:text-foreground/78',
            )}
          >
            {Icon && <Icon size={13} />}
            {it.label}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Page header inside the main panel                                 */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  badge,
  actions,
  className,
  size = 'md',
}: {
  title: ReactNode
  subtitle?: ReactNode
  icon?: LucideIcon
  badge?: ReactNode
  actions?: ReactNode
  className?: string
  size?: 'md' | 'lg'
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          {Icon && <Icon size={size === 'lg' ? 20 : 18} strokeWidth={2} className="text-foreground/78" />}
          <h1
            className={cn(
              'truncate font-semibold tracking-[-0.02em] text-foreground',
              size === 'lg' ? 'text-[26px]' : 'text-[17px]',
            )}
          >
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className={cn('mt-1 text-muted-foreground', size === 'lg' ? 'text-[15px]' : 'text-sm')}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
