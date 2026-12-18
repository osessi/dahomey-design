/**
 * Klar, ui/primitives.tsx, from Klar (https://klar.run).
 * Copyright (c) 2026 The Klar authors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight, ChevronDown, Search } from 'lucide-react'
import { cn } from '../lib/cn'

/* ------------------------------------------------------------------ */
/*  Button                                                            */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'outline' | 'primary' | 'accent' | 'ghost' | 'soft'
type ButtonSize = 'xs' | 'sm' | 'md'

const buttonVariants: Record<ButtonVariant, string> = {
  outline:
    'bg-surface-1 text-foreground border border-input hover:bg-surface-2 active:bg-surface-3',
  primary: 'bg-foreground text-background hover:opacity-90 active:opacity-80',
  accent:
    'bg-primary text-primary-foreground hover:brightness-105 active:brightness-95',
  ghost: 'text-foreground/78 hover:bg-surface-3 hover:text-foreground',
  soft: 'bg-surface-3 text-foreground hover:bg-surface-3',
}
const buttonSizes: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg',
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-[10px]',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-[10px]',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconRight?: LucideIcon
}

export function Button({
  variant = 'outline',
  size = 'sm',
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
  ...props
}: ButtonProps) {
  const iconSize = size === 'md' ? 16 : 14
  return (
    <button
      type="button"
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-[background,opacity,filter,color] duration-150 select-none',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={iconSize} strokeWidth={2} className="shrink-0" />}
      {children}
      {IconRight && <IconRight size={iconSize} strokeWidth={2} className="shrink-0 opacity-60" />}
    </button>
  )
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'sm',
  className,
  dot,
  ...props
}: Omit<ButtonProps, 'icon' | 'children'> & { icon: LucideIcon; label: string; dot?: boolean }) {
  const box = size === 'xs' ? 'size-7' : size === 'md' ? 'size-9' : 'size-8'
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-[10px] transition-colors duration-150',
        buttonVariants[variant],
        box,
        className,
      )}
      {...props}
    >
      <Icon size={size === 'md' ? 18 : 16} strokeWidth={1.9} />
      {dot && (
        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-destructive ring-2 ring-surface-1" />
      )}
    </button>
  )
}

/** Looks like a select; used for filters such as "Tessera Core ▾". */
export function SelectButton({
  children,
  icon,
  className,
  size = 'xs',
}: {
  children: ReactNode
  icon?: LucideIcon
  className?: string
  size?: ButtonSize
}) {
  return (
    <Button size={size} icon={icon} iconRight={ChevronDown} className={className}>
      {children}
    </Button>
  )
}

/* ------------------------------------------------------------------ */
/*  Badge / status                                                    */
/* ------------------------------------------------------------------ */

export type Tone =
  | 'neutral'
  | 'blue'
  | 'green'
  | 'orange'
  | 'amber'
  | 'red'
  | 'violet'
  | 'pink'
  | 'teal'
  | 'accent'

export const toneVar: Record<Tone, string> = {
  neutral: 'var(--muted-foreground)',
  blue: 'var(--primary)',
  green: 'var(--brand-3)',
  orange: 'color-mix(in srgb, var(--primary) 55%, var(--foreground))',
  amber: 'color-mix(in srgb, var(--primary) 45%, var(--brand-3))',
  red: 'var(--destructive)',
  violet: 'var(--brand-2)',
  pink: 'color-mix(in srgb, var(--brand-2) 55%, var(--destructive))',
  teal: 'var(--brand-3)',
  accent: 'var(--primary)',
}

/** Soft tinted pill. Colour is mixed from the tone so it works in light and dark. */
export function Badge({
  tone = 'neutral',
  dot,
  children,
  className,
  size = 'sm',
}: {
  tone?: Tone
  dot?: boolean
  children: ReactNode
  className?: string
  size?: 'xs' | 'sm'
}) {
  const c = toneVar[tone]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-md font-medium whitespace-nowrap',
        size === 'xs' ? 'h-5 px-1.5 text-[11px]' : 'h-6 px-2 text-xs',
        className,
      )}
      style={{
        color: tone === 'neutral' ? 'color-mix(in srgb, var(--foreground) 78%, transparent)' : `color-mix(in oklab, ${c} 88%, var(--foreground))`,
        background: `color-mix(in oklab, ${c} ${tone === 'neutral' ? 12 : 11}%, transparent)`,
      }}
    >
      {dot && <span className="size-1.5 rounded-full" style={{ background: c }} />}
      {children}
    </span>
  )
}

export function StatusDot({ tone = 'green', pulse }: { tone?: Tone; pulse?: boolean }) {
  return (
    <span
      className="inline-block size-2 shrink-0 rounded-full"
      style={{
        background: toneVar[tone],
        color: toneVar[tone],
        animation: pulse ? 'klar-pulse 2s ease-in-out infinite' : undefined,
      }}
    />
  )
}

/** Small "↗ +3" style trend marker used under KPI values. */
export function Delta({
  value,
  children,
  invert,
  className,
}: {
  value: string | number
  children?: ReactNode
  invert?: boolean
  className?: string
}) {
  const negative = typeof value === 'number' ? value < 0 : String(value).trim().startsWith('-')
  const good = invert ? negative : !negative
  const Icon = negative ? ArrowDownRight : ArrowUpRight
  const color = good ? 'var(--brand-3)' : 'var(--destructive)'
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] text-foreground/78', className)}>
      <span
        className="inline-flex size-4 items-center justify-center rounded-full"
        style={{ background: `color-mix(in oklab, ${color} 14%, transparent)`, color }}
      >
        <Icon size={11} strokeWidth={2.4} />
      </span>
      <span className="font-medium" style={{ color }}>
        {typeof value === 'number' && value > 0 ? `+${value}` : value}
      </span>
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Avatar                                                            */
/* ------------------------------------------------------------------ */

const avatarPalette = [
  ['var(--brand-3)', 'var(--brand-3)'],
  ['var(--primary)', 'var(--brand-2)'],
  ['var(--primary)', 'var(--primary)'],
  ['var(--primary)', 'var(--primary)'],
  ['var(--destructive)', 'var(--destructive)'],
  ['var(--brand-3)', 'var(--brand-3)'],
  ['var(--primary)', 'var(--primary)'],
]

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/**
 * Initial avatar. `variant="photo"` renders a soft gradient portrait-like disc
 * that reads as a photo at small sizes without shipping images.
 */
export function Avatar({
  name,
  size = 24,
  className,
  variant = 'initials',
  single,
  ring,
}: {
  name: string
  size?: number
  className?: string
  variant?: 'initials' | 'photo'
  single?: boolean
  ring?: boolean
}) {
  const h = hash(name)
  const [bg, fg] = avatarPalette[h % avatarPalette.length]
  const text = single ? initials(name)[0] : initials(name)
  if (variant === 'photo') {
    const hue = h % 360
    return (
      <span
        className={cn(
          'relative inline-flex shrink-0 items-end justify-center overflow-hidden rounded-full',
          ring && 'ring-2 ring-surface-1',
          className,
        )}
        style={{
          width: size,
          height: size,
          background: `hsl(${hue} 70% 82%)`,
        }}
        aria-label={name}
      >
        <span
          className="absolute rounded-full"
          style={{
            width: size * 0.42,
            height: size * 0.42,
            top: size * 0.2,
            background: `hsl(${(hue + 20) % 360} 35% 32% / .55)`,
          }}
        />
        <span
          className="absolute rounded-t-full"
          style={{
            width: size * 0.78,
            height: size * 0.42,
            bottom: -size * 0.06,
            background: `hsl(${(hue + 20) % 360} 35% 28% / .5)`,
          }}
        />
      </span>
    )
  }
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none',
        ring && 'ring-2 ring-surface-1',
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(9, size * 0.4),
        background: bg,
        color: fg,
      }}
      aria-label={name}
    >
      {text}
    </span>
  )
}

export function AvatarStack({
  names,
  size = 22,
  max = 4,
  variant,
  single = true,
}: {
  names: string[]
  size?: number
  max?: number
  variant?: 'initials' | 'photo'
  single?: boolean
}) {
  const shown = names.slice(0, max)
  const rest = names.length - shown.length
  return (
    <span className="inline-flex items-center">
      {shown.map((n, i) => (
        <Avatar
          key={n + i}
          name={n}
          size={size}
          ring
          variant={variant}
          single={single}
          className={i ? '-ml-1.5' : ''}
        />
      ))}
      {rest > 0 && (
        <span
          className="-ml-1.5 inline-flex items-center justify-center rounded-full bg-surface-3 text-[10px] font-semibold text-foreground/78 ring-2 ring-surface-1"
          style={{ width: size, height: size }}
        >
          +{rest}
        </span>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Icon tile: coloured glyph in a soft or solid container            */
/* ------------------------------------------------------------------ */

export function IconTile({
  icon: Icon,
  tone = 'blue',
  variant = 'solid',
  size = 28,
  className,
  rounded = 'lg',
}: {
  icon: LucideIcon
  tone?: Tone
  variant?: 'solid' | 'soft' | 'outline' | 'glyph'
  size?: number
  className?: string
  rounded?: 'full' | 'lg'
}) {
  const c = toneVar[tone]
  const style: CSSProperties =
    variant === 'solid'
      ? { background: c, color: '#fff' }
      : variant === 'soft'
        ? { background: `color-mix(in oklab, ${c} 13%, transparent)`, color: c }
        : variant === 'outline'
          ? { color: c }
          : { color: c }
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        rounded === 'full' ? 'rounded-full' : 'rounded-[9px]',
        variant === 'outline' && 'border border-border bg-surface-1',
        className,
      )}
      style={{ width: size, height: size, ...style }}
    >
      <Icon
        size={Math.round(size * (variant === 'glyph' ? 0.85 : 0.55))}
        strokeWidth={variant === 'solid' ? 2.2 : 2}
      />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Misc                                                              */
/* ------------------------------------------------------------------ */

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-surface-1 px-1.5 font-sans text-[10.5px] font-medium text-muted-foreground',
        className,
      )}
    >
      {children}
    </kbd>
  )
}

export function SearchField({
  placeholder = 'Search…',
  className,
  shortcut = '⌘K',
}: {
  placeholder?: string
  className?: string
  shortcut?: string | null
}) {
  return (
    <label
      className={cn(
        'group flex h-9 items-center gap-2.5 rounded-[10px] border border-border bg-surface-2 px-3 text-sm text-muted-foreground transition-colors focus-within:border-input focus-within:bg-surface-1 hover:border-input',
        className,
      )}
    >
      <Search size={15} strokeWidth={2} className="shrink-0" />
      <input
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
      />
      {shortcut && <Kbd>{shortcut}</Kbd>}
    </label>
  )
}

export function Progress({
  value,
  color = 'var(--primary)',
  className,
  height = 6,
  track = 'var(--surface-3)',
}: {
  value: number
  color?: string
  className?: string
  height?: number
  track?: string
}) {
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full', className)}
      style={{ height, background: track }}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="klar-grow-x h-full rounded-full"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  )
}

export function Divider({ className, vertical }: { className?: string; vertical?: boolean }) {
  return (
    <span
      className={cn(vertical ? 'h-4 w-px self-center' : 'h-px w-full', 'bg-border', className)}
    />
  )
}

export function Legend({
  items,
  className,
}: {
  items: { label: ReactNode; color: string; value?: ReactNode }[]
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-foreground/78', className)}>
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: it.color }} />
          {it.label}
          {it.value != null && <span className="klar-num text-muted-foreground">{it.value}</span>}
        </span>
      ))}
    </div>
  )
}
