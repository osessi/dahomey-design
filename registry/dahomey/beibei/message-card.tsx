"use client";

/**
 * Avis dans une conversation, from Frame Design System (https://system.beibeidesign.com).
 * Copyright (c) 2026 Beibei Zhang. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AlertTriangle, BadgeCheck, Info, type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

type MessageCardTone = 'info' | 'success' | 'warning';

const MESSAGE_CARD_TONE: Record<MessageCardTone, {
    accent: string;
    icon: LucideIcon;
}> = {
    info: { accent: 'var(--primary)', icon: Info },
    success: { accent: 'var(--brand-3)', icon: BadgeCheck },
    warning: { accent: 'var(--destructive)', icon: AlertTriangle },
};

export function MessageCard({ tone = 'info', title, body, action, }: {
    tone?: MessageCardTone;
    title?: ReactNode;
    body: ReactNode;
    action?: ReactNode;
}) {
    const { accent, icon: Icon } = MESSAGE_CARD_TONE[tone];
    return (<div role="status" className="border border-border rounded-lg overflow-hidden flex" style={{ background: 'var(--surface-1)' }}>
      <div className="w-1 shrink-0" style={{ background: accent }} aria-hidden/>
      <div className="flex-1 min-w-0 flex items-start gap-3 p-4">
        <span className="shrink-0 mt-0.5" style={{ color: accent }} aria-hidden>
          <Icon size={16} strokeWidth={1.75}/>
        </span>
        <div className="flex-1 min-w-0">
          {title && (<p className="text-base leading-[18px] font-semibold md:text-sm md:leading-[18px] text-foreground">{title}</p>)}
          <div className={`text-base leading-[22px] md:text-sm md:leading-[22px] text-muted-foreground ${title ? 'mt-1' : ''}`}>
            {body}
          </div>
          {action && <div className="mt-3">{action}</div>}
        </div>
      </div>
    </div>);
}
