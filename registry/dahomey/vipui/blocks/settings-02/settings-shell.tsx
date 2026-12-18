"use client";

/**
 * Réglages des notifications, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bell as BellIcon, CreditCard as CreditCardIcon, Key as KeyIcon, Palette as PaletteIcon, PlugZap as PlugsConnectedIcon, ShieldCheck as ShieldCheckIcon, CircleUser as UserCircleIcon } from "lucide-react";
import type { LucideIcon as Icon } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { Avatar } from "../../ui/avatar";
import { Badge } from "../../ui/badge";
import { ScrollFade } from "../../ui/scroll-fade";
import { cn } from "../../ui/utils";

export type SettingsSection =
  | "profile"
  | "notifications"
  | "security"
  | "appearance"
  | "billing"
  | "api-keys"
  | "integrations";

interface SettingsItem {
  id: SettingsSection;
  label: string;
  href: string;
  icon: Icon;
}

const groups: { title: string; items: SettingsItem[] }[] = [
  {
    title: "Account",
    items: [
      {
        id: "profile",
        label: "Profile",
        href: "/blocks/settings-01",
        icon: UserCircleIcon,
      },
      {
        id: "notifications",
        label: "Notifications",
        href: "/blocks/settings-02",
        icon: BellIcon,
      },
      {
        id: "security",
        label: "Security",
        href: "/blocks/security-01",
        icon: ShieldCheckIcon,
      },
      {
        id: "appearance",
        label: "Appearance",
        href: "/blocks/appearance-01",
        icon: PaletteIcon,
      },
    ],
  },
  {
    title: "Workspace",
    items: [
      {
        id: "billing",
        label: "Billing",
        href: "/blocks/billing-01",
        icon: CreditCardIcon,
      },
      {
        id: "api-keys",
        label: "API keys",
        href: "/blocks/api-keys-01",
        icon: KeyIcon,
      },
      {
        id: "integrations",
        label: "Integrations",
        href: "/blocks/integrations-01",
        icon: PlugsConnectedIcon,
      },
    ],
  },
];

const items = groups.flatMap((group) => group.items);

interface SettingsShellProps {
  current: SettingsSection;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function SettingsShell({
  current,
  title,
  description,
  actions,
  children,
}: SettingsShellProps) {
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scroller.current;
    const active = node?.querySelector<HTMLElement>("[aria-current=page]");
    if (!node || !active) return;
    node.scrollLeft =
      active.offsetLeft - (node.clientWidth - active.offsetWidth) / 2;
  }, []);

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-5 sm:px-6 lg:px-8">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-base font-bold text-primary-foreground"
          >
            K
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Kestrel</p>
            <p className="truncate text-xs text-muted-foreground">Settings</p>
          </div>
          <div className="ms-auto flex min-w-0 items-center gap-3">
            <Badge variant="outline" className="max-sm:hidden">
              Pro plan
            </Badge>
            <div className="hidden min-w-0 text-end sm:block">
              <p className="truncate text-sm font-medium leading-5">
                Nadia Okafor
              </p>
              <p className="truncate text-xs leading-4 text-muted-foreground">
                Workspace admin
              </p>
            </div>
            <Avatar name="Nadia Okafor" size="sm" />
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-5 sm:px-6 md:py-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-10 lg:px-8">
        <div className="min-w-0 lg:sticky lg:top-22">
          <nav aria-label="Settings, settings">
            <ScrollFade
              ref={scroller}
              orientation="horizontal"
              className="-mx-5 px-5 scrollbar-none sm:-mx-6 sm:px-6 lg:hidden"
            >
              <ul className="flex w-max gap-1.5 py-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <SettingsLink
                      item={item}
                      active={item.id === current}
                      pill
                    />
                  </li>
                ))}
              </ul>
            </ScrollFade>
            <div className="hidden lg:grid lg:gap-6">
              {groups.map((group) => (
                <div key={group.title} className="min-w-0">
                  <p className="px-3 pb-1.5 text-xs font-medium text-muted-foreground">
                    {group.title}
                  </p>
                  <ul className="grid gap-0.5">
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <SettingsLink
                          item={item}
                          active={item.id === current}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
          <div className="mt-7 hidden rounded-xl bg-card p-3.5 ring-1 ring-border/70 lg:block">
            <p className="text-xs font-medium text-muted-foreground">
              Workspace
            </p>
            <p className="mt-2 truncate text-sm font-semibold">
              Kestrel Insights
            </p>
            <p className="truncate text-xs text-muted-foreground">
              12 members · 3 environments
            </p>
          </div>
        </div>
        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-[-0.04em]">
                {title}
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>
            {actions}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function SettingsLink({
  item,
  active,
  pill = false,
}: {
  item: SettingsItem;
  active: boolean;
  pill?: boolean;
}) {
  return (
    <a
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-lg px-3 text-sm font-medium outline-offset-2 outline-transparent transition-[color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        pill
          ? "min-h-9 whitespace-nowrap pointer-coarse:min-h-11"
          : "min-h-9 w-full",
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
      )}
    >
      <item.icon
        size={17}
        fill={active ? "currentColor" : "none"}
        aria-hidden="true"
      />
      <span className="truncate">{item.label}</span>
    </a>
  );
}
