/*
 * The notification bell and its panel. The bell carries the unread count and swings once
 * when a new one arrives (announced in words too); the panel lists them by day, unread ones
 * marked by a dot and a heavier title, with « Toutes » and « Non lues » tabs. Opening one
 * marks it read and follows it; « Tout marquer comme lu » clears the count; each row can be
 * archived. Up and Down walk the rows. `NotificationList` is the same list for a full page.
 */
"use client";

import { Popover } from "@base-ui/react/popover";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { BUCKET_LABELS, countLabel, groupByDay, relativeTime, type AppLocale } from "@/components/dahomey/app/app-core";
import { Avatar, FOCUS, GHOST, ICON_BUTTON, Icon, LiveRegion, POPUP, Rosette, tone, useControllableState, useNow } from "@/components/dahomey/app/app-ui";

export type NotificationKind = "mention" | "comment" | "success" | "warning" | "info" | "security";

export type AppNotification = {
  id: string;
  title: string;
  body?: string;
  /** When it happened: a Date, an ISO string or a timestamp. */
  at: Date | string | number;
  read?: boolean;
  kind?: NotificationKind;
  /** Who did it: shows their avatar instead of the kind's glyph. */
  actor?: { name: string; avatar?: string };
  href?: string;
};

const KIND: Record<NotificationKind, { icon: React.ReactNode; color: string }> = {
  mention: { icon: <Icon.message />, color: "var(--brand-2)" },
  comment: { icon: <Icon.message />, color: "var(--brand-2)" },
  success: { icon: <Rosette size={14} color="currentColor" />, color: "var(--brand-3)" },
  warning: { icon: <Icon.warning />, color: "var(--primary)" },
  info: { icon: <Icon.info />, color: "var(--muted-foreground)" },
  security: { icon: <Icon.shield />, color: "var(--destructive)" },
};

export type NotificationLabels = {
  title: string;
  bell: (unread: number) => string;
  all: string;
  unread: string;
  markAll: string;
  archive: string;
  emptyAll: string;
  emptyUnread: string;
  viewAll: string;
  arrived: (title: string) => string;
};

const FR: NotificationLabels = {
  title: "Notifications",
  bell: (n) => (n ? `Notifications, ${n} non lue${n > 1 ? "s" : ""}` : "Notifications"),
  all: "Toutes",
  unread: "Non lues",
  markAll: "Tout marquer comme lu",
  archive: "Archiver",
  emptyAll: "Rien de nouveau. Les mentions, les commentaires et les alertes arriveront ici.",
  emptyUnread: "Tout est lu.",
  viewAll: "Tout voir",
  arrived: (t) => `Nouvelle notification : ${t}`,
};
const EN: NotificationLabels = {
  title: "Notifications",
  bell: (n) => (n ? `Notifications, ${n} unread` : "Notifications"),
  all: "All",
  unread: "Unread",
  markAll: "Mark all as read",
  archive: "Archive",
  emptyAll: "Nothing new. Mentions, comments and alerts will land here.",
  emptyUnread: "You're all caught up.",
  viewAll: "View all",
  arrived: (t) => `New notification: ${t}`,
};

type ListProps = {
  notifications: AppNotification[];
  onOpen?: (n: AppNotification) => void;
  onArchive?: (n: AppNotification) => void;
  filter?: "all" | "unread";
  locale?: AppLocale;
  labels?: Partial<NotificationLabels>;
  className?: string;
};

/** The notifications grouped by day, newest first. */
export function NotificationList({ notifications, onOpen, onArchive, filter = "all", locale = "fr", labels: labelsProp, className }: ListProps) {
  const labels = { ...(locale === "fr" ? FR : EN), ...labelsProp };
  const now = useNow();
  const reduced = useReducedMotion() === true;
  const ref = React.useRef<HTMLDivElement>(null);
  const shown = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;
  const groups = groupByDay(shown, (n) => n.at, now);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const rows = [...(ref.current?.querySelectorAll<HTMLElement>("[data-notification-row]") ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  if (shown.length === 0)
    return (
      <div className={cn("grid place-items-center gap-2 px-6 py-10 text-center", className)}>
        <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted-foreground">{filter === "unread" ? <Rosette size={20} /> : <Icon.bell />}</span>
        <p className="max-w-[260px] text-[13px] leading-relaxed text-pretty text-muted-foreground">{filter === "unread" ? labels.emptyUnread : labels.emptyAll}</p>
      </div>
    );

  return (
    <div ref={ref} onKeyDown={onKeyDown} className={cn("grid gap-3", className)}>
      {groups.map((g) => (
        <section key={g.bucket} aria-label={BUCKET_LABELS[locale][g.bucket]}>
          <h3 className="px-3 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{BUCKET_LABELS[locale][g.bucket]}</h3>
          <ul className="grid gap-px">
            <AnimatePresence initial={false}>
              {g.items.map((n) => {
                const kind = KIND[n.kind ?? "info"];
                return (
                  <motion.li
                    key={n.id}
                    layout={reduced ? false : "position"}
                    initial={reduced ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 24, transition: { duration: 0.18 } }}
                    className="group/n relative"
                  >
                    <button
                      type="button"
                      data-notification-row=""
                      onClick={() => onOpen?.(n)}
                      className={cn("flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2 focus-visible:bg-surface-2", FOCUS, onArchive && "pr-11")}
                    >
                      {n.actor ? (
                        <Avatar name={n.actor.name} src={n.actor.avatar} size={30} />
                      ) : (
                        <span aria-hidden="true" className="grid size-[30px] shrink-0 place-items-center rounded-full [&_svg]:size-3.5" style={tone(kind.color)}>
                          {kind.icon}
                        </span>
                      )}
                      <span className="grid min-w-0 flex-1 gap-0.5">
                        <span className={cn("text-[13px] leading-snug text-pretty", n.read ? "text-muted-foreground" : "font-medium text-foreground")}>
                          {n.title}
                          {!n.read && <span className="sr-only">, {labels.unread.toLowerCase()}</span>}
                        </span>
                        {n.body && <span className="line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">{n.body}</span>}
                        <time dateTime={new Date(n.at).toISOString()} className="text-[11.5px] text-[var(--faint,var(--muted-foreground))] tabular-nums">
                          {relativeTime(n.at, now, locale)}
                        </time>
                      </span>
                      {!n.read && <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                    </button>
                    {onArchive && (
                      <button
                        type="button"
                        aria-label={`${labels.archive} : ${n.title}`}
                        onClick={() => onArchive(n)}
                        className={cn(ICON_BUTTON, "absolute top-2 right-2 size-7 opacity-0 group-hover/n:opacity-100 focus-visible:opacity-100 [&_svg]:size-3.5")}
                      >
                        <Icon.archive />
                      </button>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  );
}

export type NotificationCenterProps = {
  notifications?: AppNotification[];
  defaultNotifications?: AppNotification[];
  onNotificationsChange?: (next: AppNotification[]) => void;
  /** Called when a notification is opened, after it is marked read. */
  onOpen?: (n: AppNotification) => void;
  /** A page with every notification: adds « Tout voir » at the foot. */
  viewAllHref?: string;
  locale?: AppLocale;
  labels?: Partial<NotificationLabels>;
  side?: "bottom" | "right" | "top";
  align?: "start" | "center" | "end";
  className?: string;
};

/** The bell with its unread count, opening the panel of notifications. */
export function NotificationCenter({
  notifications: value,
  defaultNotifications = [],
  onNotificationsChange,
  onOpen,
  viewAllHref,
  locale = "fr",
  labels: labelsProp,
  side = "bottom",
  align = "end",
  className,
}: NotificationCenterProps) {
  const labels = { ...(locale === "fr" ? FR : EN), ...labelsProp };
  const [list, setList] = useControllableState(value, defaultNotifications, onNotificationsChange);
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<"all" | "unread">("all");
  const reduced = useReducedMotion() === true;
  const bell = useAnimationControls();
  const unread = list.filter((n) => !n.read).length;
  const count = countLabel(unread);

  // A notification that was not there before: swing the bell once and say it.
  const [known, setKnown] = React.useState(() => new Set(list.map((n) => n.id)));
  const [arrival, setArrival] = React.useState({ text: "", n: 0 });
  const fresh = list.filter((n) => !known.has(n.id) && !n.read);
  if (list.some((n) => !known.has(n.id))) {
    setKnown(new Set(list.map((n) => n.id)));
    if (fresh.length) setArrival({ text: labels.arrived(fresh[0].title), n: arrival.n + 1 });
  }
  React.useEffect(() => {
    if (arrival.n === 0 || reduced) return;
    void bell.start({ rotate: [0, -16, 13, -9, 6, -3, 0], transition: { duration: 0.7, ease: "easeInOut" } });
  }, [arrival.n, bell, reduced]);

  const markRead = (ids: string[]) => setList(list.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger aria-label={labels.bell(unread)} className={cn(ICON_BUTTON, "relative size-9 data-popup-open:bg-surface-2 data-popup-open:text-foreground", className)}>
        <motion.span animate={bell} style={{ originY: 0.1 }} className="grid place-items-center">
          <Icon.bell className="size-[18px]" />
        </motion.span>
        <AnimatePresence>
          {count && (
            <motion.span
              key={count}
              aria-hidden="true"
              initial={reduced ? false : { scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 28 }}
              className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 font-mono text-[10px] leading-none font-semibold text-primary-foreground tabular-nums ring-2 ring-background"
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
      </Popover.Trigger>
      <LiveRegion message={arrival.text} />
      <Popover.Portal>
        <Popover.Positioner side={side} align={align} sideOffset={8} collisionPadding={12} className="z-50 outline-none">
          <Popover.Popup className={cn(POPUP, "flex max-h-[min(560px,var(--available-height))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden bg-surface-1")}>
            <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
              <Popover.Title className="px-1 text-[14px] font-semibold tracking-[-0.01em]">{labels.title}</Popover.Title>
              <button type="button" onClick={() => markRead(list.map((n) => n.id))} disabled={unread === 0} className={cn(GHOST, "h-7 text-[12.5px]")}>
                {labels.markAll}
              </button>
            </div>
            <div role="tablist" aria-label={labels.title} className="mx-3 mb-2 flex gap-1 rounded-lg bg-surface-2 p-0.5">
              {(["all", "unread"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      const next = t === "all" ? "unread" : "all";
                      setTab(next);
                      (e.currentTarget.parentElement?.querySelector(`[data-tab="${next}"]`) as HTMLElement | null)?.focus();
                    }
                  }}
                  data-tab={t}
                  tabIndex={tab === t ? 0 : -1}
                  className={cn("relative flex h-7 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md text-[12.5px] font-medium transition-colors", FOCUS, tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {tab === t && <motion.span layoutId="dh-notif-tab" aria-hidden="true" className="absolute inset-0 -z-0 rounded-md bg-surface-3" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative">{t === "all" ? labels.all : labels.unread}</span>
                  {t === "unread" && unread > 0 && <span className="relative font-mono text-[11px] text-muted-foreground tabular-nums">{unread}</span>}
                </button>
              ))}
            </div>
            <div role="tabpanel" aria-label={tab === "all" ? labels.all : labels.unread} className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-2 [scrollbar-width:thin]">
              <NotificationList
                notifications={list}
                filter={tab}
                locale={locale}
                labels={labelsProp}
                onOpen={(n) => {
                  if (!n.read) markRead([n.id]);
                  onOpen?.({ ...n, read: true });
                }}
                onArchive={(n) => setList(list.filter((x) => x.id !== n.id))}
              />
            </div>
            {viewAllHref && (
              <a href={viewAllHref} className={cn("flex h-10 shrink-0 items-center justify-center gap-1.5 bg-surface-2/60 text-[12.5px] font-medium text-muted-foreground hover:text-foreground", FOCUS)}>
                {labels.viewAll}
                <Icon.arrowRight className="size-3.5" />
              </a>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
