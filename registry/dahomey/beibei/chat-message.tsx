"use client";

/**
 * Message de conversation, from Frame Design System (https://system.beibeidesign.com).
 * Copyright (c) 2026 Beibei Zhang. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Sparkles } from 'lucide-react';
import { type ReactNode } from 'react';

export function ChatMessage({ role, content, streaming = false, avatar, showAvatar = true, meta, }: {
    role: 'user' | 'assistant';
    content?: ReactNode;
    streaming?: boolean;
    avatar?: ReactNode;
    showAvatar?: boolean;
    meta?: ReactNode;
}) {
    const isUser = role === 'user';
    const bubbleStyle = isUser
        ? { background: 'var(--primary)', color: 'var(--primary-foreground)' }
        : undefined;
    const bubbleClass = isUser
        ? 'rounded-xl rounded-tr-[4px] px-4 py-3 text-base leading-8'
        : 'rounded-xl rounded-tl-[4px] px-4 py-3 text-base leading-8 bg-foreground/5 text-foreground';
    const defaultAvatar = (<div className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-foreground/5 text-foreground" aria-hidden>
      <Sparkles size={16} strokeWidth={1.5}/>
    </div>);
    return (<div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && showAvatar && (avatar ?? defaultAvatar)}
      <div className={`flex flex-col gap-1 max-w-[80%] min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={bubbleClass} style={bubbleStyle}>
          {content}
          {streaming && (<span className={`inline-flex items-center gap-1 align-middle ${content ? 'ml-1' : ''}`} role="status" aria-label="Assistant is typing">
              <span className="animate-bounce [animation-duration:1.4s] nth-2:[animation-delay:0.2s] nth-3:[animation-delay:0.4s] motion-reduce:animate-none w-1.5 h-1.5 rounded-full bg-current opacity-60"/>
              <span className="animate-bounce [animation-duration:1.4s] nth-2:[animation-delay:0.2s] nth-3:[animation-delay:0.4s] motion-reduce:animate-none w-1.5 h-1.5 rounded-full bg-current opacity-60"/>
              <span className="animate-bounce [animation-duration:1.4s] nth-2:[animation-delay:0.2s] nth-3:[animation-delay:0.4s] motion-reduce:animate-none w-1.5 h-1.5 rounded-full bg-current opacity-60"/>
            </span>)}
        </div>
        {meta && <div className="text-xs text-muted-foreground px-1">{meta}</div>}
      </div>
    </div>);
}
