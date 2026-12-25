"use client";

/**
 * Lignes de version avec mise à jour disponible, from Frame Design System (https://system.beibeidesign.com).
 * Copyright (c) 2026 Beibei Zhang. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AlertTriangle, BadgeCheck, Clock, Loader2, type LucideIcon, Send, Smile, XCircle } from 'lucide-react';
import { type ReactNode } from 'react';

export type StatusVariant = 'pending' | 'in-progress' | 'submitted' | 'in-review' | 'success' | 'failed' | 'expired' | 'neutral';

const STATUS_ICONS: Record<StatusVariant, LucideIcon> = {
    'pending': AlertTriangle,
    'in-progress': Clock,
    'submitted': Send,
    'in-review': Smile,
    'success': BadgeCheck,
    'failed': XCircle,
    'expired': Clock,
    'neutral': Clock,
};

/** Each state's colour, as a Dahomey token. */
const STATUS_TONE: Record<StatusVariant, string> = {
    'pending': 'var(--primary)',
    'in-progress': 'var(--brand-2)',
    'submitted': 'var(--brand-2)',
    'in-review': 'var(--primary)',
    'success': 'var(--brand-3)',
    'failed': 'var(--destructive)',
    'expired': 'var(--muted-foreground)',
    'neutral': 'var(--foreground)',
};

export function StatusTag({ variant, label, showIcon = true, size = 'md', icon, outline = false, tooltip, }: {
    variant: StatusVariant;
    label: ReactNode;
    showIcon?: boolean;
    size?: 'sm' | 'md';
    icon?: LucideIcon;
    outline?: boolean;
    tooltip?: string;
}) {
    const Icon = icon ?? STATUS_ICONS[variant];
    const isSmall = size === 'sm';
    const tone = STATUS_TONE[variant];
    const ink = `color-mix(in srgb, ${tone} 60%, var(--foreground))`;
    const surface = outline
        ? { background: 'var(--background)', color: ink, border: '1px solid var(--border)' }
        : { background: `color-mix(in srgb, ${tone} 12%, transparent)`, color: ink };
    return (<span className={`inline-flex items-center whitespace-nowrap shrink-0 rounded-[4px] tracking-[-0.3px] font-normal ${isSmall ? 'gap-1 px-2 py-0.5 text-xs' : 'gap-1.5 px-3 py-1 text-base leading-[22px] md:text-sm md:leading-[22px]'} ${tooltip ? 'cursor-help' : ''}`} style={surface} title={tooltip} tabIndex={tooltip ? 0 : undefined} role={tooltip ? 'note' : undefined}>
      {showIcon && <Icon size={isSmall ? 12 : 14} strokeWidth={2}/>}
      {label}
    </span>);
}

export function VersionRow({ label, current, latest, status, error, loading, }: {
    label: string;
    current: string;
    latest: string | null;
    status: 'up-to-date' | 'update-available' | 'unknown';
    error?: string;
    loading?: boolean;
}) {
    const statusVariant = status === 'up-to-date' ? 'success' : status === 'update-available' ? 'pending' : 'neutral';
    const statusLabel = status === 'up-to-date' ? 'Up to date' : status === 'update-available' ? 'Update available' : 'Unknown';
    return (<div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-base leading-[18px] font-semibold md:text-sm md:leading-[18px] text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {current}
            {latest && latest !== current && (<span className="text-muted-foreground"> → {latest}</span>)}
          </p>
        </div>
        <div className="shrink-0">
          {loading ? (<Loader2 size={16} className="animate-spin text-muted-foreground"/>) : (<StatusTag variant={statusVariant} label={statusLabel} size="sm"/>)}
        </div>
      </div>
      {error && (<p className="text-xs text-muted-foreground mt-2">{error}</p>)}
    </div>);
}
