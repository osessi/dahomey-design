'use client';

/**
 * Popover d'alertes, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import {
  BellIcon,
  CheckCheckIcon,
  Settings2Icon,
  ClockIcon,
  RocketIcon,
  ShieldAlertIcon,
  CloudCheckIcon,
} from 'lucide-react';

import { Button } from '@/components/dahomey/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './primitives/popover';
import { cn } from '@/lib/utils';

const notifications = [
  {
    id: 1,
    icon: RocketIcon,
    message: 'Production deployment #842 successful',
    category: 'System',
    color: 'bg-brand-3/10 text-brand-3',
    time: '12 min',
  },
  {
    id: 2,
    icon: ShieldAlertIcon,
    message: 'Unauthorized access attempt blocked',
    category: 'Security',
    color: 'bg-destructive/10 text-destructive',
    time: '45 min',
  },
  {
    id: 3,
    icon: CloudCheckIcon,
    message: 'Architecture backup completed successfully',
    category: 'Backup',
    color: 'bg-primary/10 text-primary',
    time: '2 hours',
  },
];

const Popover11 = () => {
  const [readMessages, setReadMessages] = useState([3]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="group rounded-xl border-border transition-all hover:bg-surface-1 active:scale-95"
        >
          <BellIcon className="size-4 text-muted-foreground transition-transform group-hover:scale-110" />
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 overflow-hidden rounded-xl border border-border bg-surface-1 p-0 shadow-none transition-all">
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-background bg-surface-1/50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Alerts
              </span>
              <div className="rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[9px] leading-none font-bold text-primary">
                {
                  notifications.filter((i) => !readMessages.includes(i.id))
                    .length
                }{' '}
                new
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <Button
                variant="ghost"
                className="size-7 rounded-lg p-0 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-brand-3"
                onClick={() =>
                  setReadMessages(notifications.map((item) => item.id))
                }
                title="Mark all as read"
              >
                <CheckCheckIcon className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                className="size-7 rounded-lg p-0 text-muted-foreground transition-colors hover:bg-surface-2"
                title="Settings"
              >
                <Settings2Icon className="size-3.5" />
              </Button>
            </div>
          </div>

          <ul className="flex flex-col gap-1.5 p-2">
            {notifications.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'group relative flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-all',
                  !readMessages.includes(item.id)
                    ? 'border-border bg-surface-1/50'
                    : 'border-transparent bg-transparent hover:border-border hover:bg-surface-1',
                )}
                onClick={() => setReadMessages([...readMessages, item.id])}
              >
                <div
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-xl border border-transparent transition-all group-hover:scale-105',
                    item.color,
                  )}
                >
                  <item.icon className="size-4" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0">
                  <div className="line-clamp-2 text-[12px] leading-tight font-semibold tracking-tight text-foreground">
                    {item.message}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="text-[9px] font-medium text-muted-foreground">
                      {item.category}
                    </p>
                    <div className="flex items-center gap-1.5 opacity-60">
                      <ClockIcon className="size-2.5 text-muted-foreground" />
                      <p className="text-[9px] font-normal tracking-tight whitespace-nowrap text-muted-foreground">
                        {item.time} ago
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-border p-3">
            <Button
              variant="outline"
              className="w-full rounded-xl border-border bg-surface-1 text-[11px] font-semibold text-muted-foreground shadow-none transition-all hover:text-primary active:scale-95"
            >
              View all alerts
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Popover11;
