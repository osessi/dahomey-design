'use client';

/**
 * Agent research, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// TODO(custom): how a step went, as a 16px mark (running, done, failed, waiting, skipped); Wideset has no spinner and StatusBadge is a labelled badge.
import type { IconComponent as RemixiconComponentType } from "../../lib/icons";
import { CheckIcon, CircleXIcon, ClockIcon, LoaderCircleIcon, MinusIcon } from "../../lib/icons";
import { cn } from '../../lib/utils';

import type { StepStatus } from './model';
import { SWAP } from './motion';

const MARK: Record<StepStatus, { icon: RemixiconComponentType; name: string; className: string }> =
  {
    running: {
      icon: LoaderCircleIcon,
      name: 'Running',
      className: 'text-ws-static-subtle motion-safe:animate-spin',
    },
    done: { icon: CheckIcon, name: 'Done', className: 'text-ws-static-subtle' },
    failed: { icon: CircleXIcon, name: 'Failed', className: 'text-ws-semantic-negative' },
    waiting: { icon: ClockIcon, name: 'Waiting for you', className: 'text-ws-semantic-notice' },
    skipped: { icon: MinusIcon, name: 'Skipped', className: 'text-ws-static-subtle' },
  };

/**
 * The mark a step row starts with. Done is a quiet grey check: colour is kept for what needs a
 * look (failed, waiting for you). In a running turn the mark that follows the spinner grows in.
 */
export function StepMark({ status, live = false }: { status: StepStatus; live?: boolean }) {
  const { icon: Icon, name, className } = MARK[status];
  return (
    <>
      <Icon
        aria-hidden
        className={cn('size-ws-9 shrink-0', className, live && status !== 'running' && SWAP)}
      />
      <span className="sr-only">{name}:</span>
    </>
  );
}
