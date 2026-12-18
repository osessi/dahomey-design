'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): the context in short, opened from its meter (the amount, the limit, a bar, what fills it, Compact); ProgressBar has no neutral variant yet (#58), and Wideset has no usage meter.
import { Button } from '../../ui/button/Button';
import { Popup } from '../../ui/popup/Popup';
import { ProgressBar } from '../../ui/progress-bar/ProgressBar';

import { ContextMeter } from './context-meter';
import type { Context } from './model';

const tokens = new Intl.NumberFormat('en-US', { notation: 'compact' });

/**
 * The context meter and the short summary it opens: built as the billing block's usage meter is
 * (the amount, the limit beside it, a bar, one line of what happens next), then what the context
 * is made of and the one thing to do about it.
 */
export function ContextSummary({
  used,
  limit,
  parts,
  onCompact,
}: Context & {
  /** Compacts the conversation; the popup closes after it. Without it there is no Compact button. */
  onCompact?: () => void;
}) {
  return (
    <Popup>
      <Popup.Trigger {...{ asChild: true }}>
        <ContextMeter share={used / limit} />
      </Popup.Trigger>
      <Popup.Container side="top" align="start" aria-label="Context" className="ws-block-utility w-[18rem]">
        <Popup.Content contentClassName="gap-ws-9 flex flex-col">
          <div className="gap-ws-5 flex flex-col">
            <div className="gap-ws-3 flex flex-col">
              <h3 className="typography-label-sm text-ws-static-subtle">Context</h3>
              <p className="gap-ws-3 flex items-baseline tabular-nums">
                <span className="typography-subtitle-sm text-ws-static-strong">
                  {tokens.format(used)}
                </span>
                <span className="typography-body-md text-ws-static-subtle">
                  / {tokens.format(limit)} tokens
                </span>
              </p>
            </div>
            <ProgressBar
              value={used}
              max={limit}
              aria-label={`Context: ${tokens.format(used)} of ${tokens.format(limit)} tokens`}
            />
            <p className="typography-caption-md text-ws-static-subtle">
              The conversation is compacted by itself when it is nearly full.
            </p>
          </div>
          <dl className="typography-body-md gap-ws-3 flex flex-col">
            {parts.map((part) => (
              <div key={part.label} className="gap-ws-7 flex items-baseline justify-between">
                <dt className="text-ws-static-subtle">{part.label}</dt>
                <dd className="text-ws-static-base tabular-nums">{tokens.format(part.tokens)}</dd>
              </div>
            ))}
          </dl>
          {/* Offered only when something compacts: a button that does nothing is not offered. */}
          {onCompact && (
            <Popup.Close {...{ asChild: true }}>
              <Button
                variant="secondary"
                preset="border"
                size="sm"
                className="w-full"
                onClick={onCompact}
              >
                Compact now
              </Button>
            </Popup.Close>
          )}
        </Popup.Content>
      </Popup.Container>
    </Popup>
  );
}
