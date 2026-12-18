/*
 * Who tells you what, and how: events down the side, channels across (in-app, e-mail, SMS…),
 * one checkbox per pair. A channel's header box turns it on or off for every event (mixed
 * when only some), a channel that is not set up yet is greyed with the reason, and an event
 * that must reach you (security) keeps its channel locked on. Under the grid: quiet hours,
 * when nothing but the locked events may ring, and how often e-mails are bundled. Narrower
 * than `stackBelow`, each event becomes a card of channel toggles.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dahomey/checkbox";
import { Switch } from "@/components/dahomey/switch";
import { FIELD, FOCUS, Icon, useControllableState, useWidth } from "@/components/dahomey/app/app-ui";

export type PrefChannel = { id: string; label: string; icon?: React.ReactNode; /** False: not set up yet, greyed. */ available?: boolean; reason?: string };
export type PrefEvent = { id: string; label: string; description?: string; group?: string; /** Channels that stay on (security). */ locked?: string[] };
export type Digest = "instant" | "daily" | "weekly";
export type NotificationPrefs = {
  /** The channels each event uses, by event id. */
  matrix: Record<string, string[]>;
  quiet: { enabled: boolean; from: string; to: string };
  digest: Digest;
};

export type NotificationPreferencesLabels = {
  event: string;
  all: (channel: string) => string;
  pair: (event: string, channel: string) => string;
  locked: string;
  quiet: string;
  quietHint: string;
  from: string;
  to: string;
  digest: string;
  digestHint: string;
  digests: Record<Digest, string>;
};

const LABELS: NotificationPreferencesLabels = {
  event: "Évènement",
  all: (c) => `${c} pour tous les évènements`,
  pair: (e, c) => `${c} pour « ${e} »`,
  locked: "Toujours envoyé, pour ta sécurité",
  quiet: "Heures calmes",
  quietHint: "Rien ne sonne pendant ces heures, sauf les alertes de sécurité.",
  from: "De",
  to: "à",
  digest: "Envoi des e-mails",
  digestHint: "Les e-mails peuvent arriver un par un ou en résumé.",
  digests: { instant: "Un par un", daily: "Par jour", weekly: "Par semaine" },
};

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

export type NotificationPreferencesProps = {
  channels: PrefChannel[];
  events: PrefEvent[];
  value?: NotificationPrefs;
  defaultValue?: NotificationPrefs;
  onValueChange?: (value: NotificationPrefs) => void;
  /** Shows the e-mail bundling choice. */
  showDigest?: boolean;
  stackBelow?: number;
  labels?: Partial<NotificationPreferencesLabels>;
  className?: string;
};

export function NotificationPreferences({ channels, events, value: valueProp, defaultValue, onValueChange, showDigest = true, stackBelow = 620, labels: labelsProp, className }: NotificationPreferencesProps) {
  const labels = { ...LABELS, ...labelsProp, digests: { ...LABELS.digests, ...labelsProp?.digests } };
  const [value, setValue] = useControllableState(valueProp, defaultValue ?? { matrix: {}, quiet: { enabled: false, from: "22:00", to: "07:00" }, digest: "instant" }, onValueChange);
  const [ref, width] = useWidth<HTMLDivElement>();
  const stacked = width > 0 && width < stackBelow;
  const id = React.useId();

  const usable = (c: PrefChannel) => c.available !== false;
  const isLocked = (e: PrefEvent, c: PrefChannel) => e.locked?.includes(c.id) ?? false;
  const on = (e: PrefEvent, c: PrefChannel) => isLocked(e, c) || (usable(c) && (value.matrix[e.id] ?? []).includes(c.id));
  const set = (e: PrefEvent, c: PrefChannel, next: boolean) => {
    const cur = value.matrix[e.id] ?? [];
    const list = next ? [...new Set([...cur, c.id])] : cur.filter((x) => x !== c.id);
    setValue({ ...value, matrix: { ...value.matrix, [e.id]: channels.filter((ch) => list.includes(ch.id)).map((ch) => ch.id) } });
  };
  const column = (c: PrefChannel) => {
    const free = events.filter((e) => !isLocked(e, c));
    const count = free.filter((e) => on(e, c)).length;
    return { all: free.length > 0 && count === free.length, some: count > 0 && count < free.length };
  };
  const setColumn = (c: PrefChannel, next: boolean) => {
    const matrix = { ...value.matrix };
    for (const e of events) {
      if (isLocked(e, c)) continue;
      const cur = matrix[e.id] ?? [];
      const list = next ? [...new Set([...cur, c.id])] : cur.filter((x) => x !== c.id);
      matrix[e.id] = channels.filter((ch) => list.includes(ch.id)).map((ch) => ch.id);
    }
    setValue({ ...value, matrix });
  };

  const groups: { name?: string; items: PrefEvent[] }[] = [];
  for (const e of events) {
    const last = groups[groups.length - 1];
    if (last && last.name === e.group) last.items.push(e);
    else groups.push({ name: e.group, items: [e] });
  }

  const box = (e: PrefEvent, c: PrefChannel) => (
    <Checkbox
      checked={on(e, c)}
      disabled={!usable(c) || isLocked(e, c)}
      onCheckedChange={(v) => set(e, c, v === true)}
      aria-label={labels.pair(e.label, c.label)}
      title={isLocked(e, c) ? labels.locked : !usable(c) ? c.reason : undefined}
    />
  );

  return (
    <div ref={ref} data-slot="notification-preferences" className={cn("grid gap-4", className)}>
      {stacked ? (
        <div className="grid gap-2">
          {events.map((e) => (
            <fieldset key={e.id} className="grid gap-2.5 rounded-xl bg-surface-1 p-4">
              <legend className="contents">
                <span className="text-[13.5px] font-medium">{e.label}</span>
              </legend>
              {e.description && <p className="-mt-1.5 text-[12.5px] text-muted-foreground">{e.description}</p>}
              <div className="flex flex-wrap gap-1.5">
                {channels.map((c) => {
                  const checked = on(e, c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={labels.pair(e.label, c.label)}
                      disabled={!usable(c) || isLocked(e, c)}
                      onClick={() => set(e, c, !checked)}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors duration-150 disabled:cursor-not-allowed motion-reduce:transition-none [&_svg]:size-3.5",
                        FOCUS,
                        checked ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground hover:text-foreground",
                        !usable(c) && "opacity-45",
                      )}
                    >
                      {isLocked(e, c) ? <Icon.lock /> : c.icon}
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-surface-1">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th scope="col" className="px-5 pt-4 pb-3 text-left text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">
                  {labels.event}
                </th>
                {channels.map((c) => {
                  const col = column(c);
                  return (
                    <th key={c.id} scope="col" className="w-[104px] px-2 pt-4 pb-3 text-center align-bottom font-medium">
                      <span className="flex flex-col items-center gap-2" title={usable(c) ? undefined : c.reason}>
                        <span className={cn("flex items-center gap-1.5 text-[12.5px] [&_svg]:size-3.5 [&_svg]:text-muted-foreground", usable(c) ? "text-foreground" : "text-muted-foreground")}>
                          {c.icon}
                          {c.label}
                        </span>
                        <Checkbox checked={col.all} indeterminate={col.some} disabled={!usable(c)} onCheckedChange={(v) => setColumn(c, v === true)} aria-label={labels.all(c.label)} />
                      </span>
                      {!usable(c) && c.reason && <span className="sr-only">{c.reason}</span>}
                    </th>
                  );
                })}
              </tr>
            </thead>
            {groups.map((g, gi) => (
              <tbody key={g.name ?? gi}>
                {g.name && (
                  <tr>
                    <th colSpan={channels.length + 1} scope="colgroup" className="bg-surface-2/50 px-5 py-1.5 text-left text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">
                      {g.name}
                    </th>
                  </tr>
                )}
                {g.items.map((e) => (
                  <tr key={e.id} className="transition-colors hover:bg-surface-2/40">
                    <th scope="row" className="px-5 py-3 text-left font-normal">
                      <span className="block text-[13px] font-medium text-foreground">{e.label}</span>
                      {e.description && <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">{e.description}</span>}
                    </th>
                    {channels.map((c) => (
                      <td key={c.id} className="px-2 py-3 text-center">
                        <span className="inline-flex items-center justify-center gap-1">
                          {box(e, c)}
                          {isLocked(e, c) && <Icon.lock className="size-3 text-muted-foreground" />}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      )}

      <div className={cn("grid gap-2", !stacked && showDigest && "grid-cols-2")}>
        <div className="grid content-start gap-3 rounded-xl bg-surface-1 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <label htmlFor={`${id}-quiet`} className="flex items-center gap-2 text-[13.5px] font-medium">
                <Icon.moon className="size-3.5 text-muted-foreground" />
                {labels.quiet}
              </label>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{labels.quietHint}</p>
            </div>
            <Switch id={`${id}-quiet`} checked={value.quiet.enabled} onCheckedChange={(v) => setValue({ ...value, quiet: { ...value.quiet, enabled: v } })} />
          </div>
          <div className={cn("flex items-center gap-2 text-[12.5px] text-muted-foreground", !value.quiet.enabled && "opacity-50")}>
            <label htmlFor={`${id}-from`}>{labels.from}</label>
            <select id={`${id}-from`} disabled={!value.quiet.enabled} value={value.quiet.from} onChange={(e) => setValue({ ...value, quiet: { ...value.quiet, from: e.target.value } })} className={cn(FIELD, "h-8 w-[92px] font-mono tabular-nums")}>
              {HOURS.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
            <label htmlFor={`${id}-to`}>{labels.to}</label>
            <select id={`${id}-to`} disabled={!value.quiet.enabled} value={value.quiet.to} onChange={(e) => setValue({ ...value, quiet: { ...value.quiet, to: e.target.value } })} className={cn(FIELD, "h-8 w-[92px] font-mono tabular-nums")}>
              {HOURS.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </div>
        </div>
        {showDigest && (
          <fieldset className="grid content-start gap-3 rounded-xl bg-surface-1 p-4">
            <legend className="contents">
              <span className="flex items-center gap-2 text-[13.5px] font-medium">
                <Icon.mail className="size-3.5 text-muted-foreground" />
                {labels.digest}
              </span>
            </legend>
            <p className="-mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{labels.digestHint}</p>
            <div role="radiogroup" aria-label={labels.digest} className="flex gap-1 rounded-lg bg-surface-2 p-0.5">
              {(["instant", "daily", "weekly"] as Digest[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={value.digest === d}
                  tabIndex={value.digest === d ? 0 : -1}
                  onClick={() => setValue({ ...value, digest: d })}
                  onKeyDown={(e) => {
                    const all: Digest[] = ["instant", "daily", "weekly"];
                    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                    if (!step) return;
                    e.preventDefault();
                    const next = all[(all.indexOf(value.digest) + step + 3) % 3];
                    setValue({ ...value, digest: next });
                    (e.currentTarget.parentElement?.querySelector(`[data-digest="${next}"]`) as HTMLElement | null)?.focus();
                  }}
                  data-digest={d}
                  className={cn("h-7 flex-1 cursor-pointer rounded-md px-2 text-[12px] font-medium transition-colors duration-150", FOCUS, value.digest === d ? "bg-surface-3 text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {labels.digests[d]}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  );
}
