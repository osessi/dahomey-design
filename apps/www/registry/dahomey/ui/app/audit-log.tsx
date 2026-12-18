/*
 * Who did what, and when. The entries are grouped by day, each with the nature of the action
 * (created, changed, removed, accessed: read from its verb), who did it (or the system), what
 * it touched and the time. Search ignores accents; the nature and the person filter; « Exporter »
 * downloads what is shown as CSV. An entry opens a side panel with its full record: exact
 * time, address, action code and the changed fields, before and after. « Afficher plus » adds
 * the next page.
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { auditKind, clock, dayTitle, diffFields, fold, toCsv, type AppLocale, type AuditKind } from "@/components/dahomey/app/app-core";
import { Avatar, FIELD, FOCUS, GHOST, ICON_BUTTON, Icon, SECONDARY, tone } from "@/components/dahomey/app/app-ui";

export type AuditEntry = {
  id: string;
  at: Date | string | number;
  /** Null: done by the system (a schedule, an automation). */
  actor: { name: string; email?: string; avatar?: string } | null;
  /** A stable code, `member.invite`, `key.revoke`: its last verb gives the nature. */
  action: string;
  /** What a person reads: « a invité Kossi Adjovi ». */
  summary: string;
  target?: { type: string; label: string; href?: string };
  ip?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};

const KIND: Record<AuditKind, { color: string; icon: React.ReactNode; fr: string; en: string }> = {
  create: { color: "var(--brand-3)", icon: <Icon.plus />, fr: "Créations", en: "Created" },
  update: { color: "var(--brand-2)", icon: <Icon.edit />, fr: "Modifications", en: "Changed" },
  delete: { color: "var(--destructive)", icon: <Icon.trash />, fr: "Suppressions", en: "Removed" },
  access: { color: "var(--primary)", icon: <Icon.eye />, fr: "Accès", en: "Access" },
};

export type AuditLogProps = {
  entries: AuditEntry[];
  /** Entries shown at first; « Afficher plus » adds as many. */
  pageSize?: number;
  /** The file name of the export, without extension. */
  exportName?: string;
  locale?: AppLocale;
  className?: string;
};

const show = (v: unknown) => (v === null || v === undefined || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v));

export function AuditLog({ entries, pageSize = 20, exportName = "journal-audit", locale = "fr", className }: AuditLogProps) {
  const fr = locale === "fr";
  const [query, setQuery] = React.useState("");
  const [kind, setKind] = React.useState<AuditKind | "all">("all");
  const [actor, setActor] = React.useState("");
  const [limit, setLimit] = React.useState(pageSize);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const id = React.useId();
  const system = fr ? "Système" : "System";

  const actors = [...new Set(entries.map((e) => e.actor?.name ?? system))].sort((a, b) => a.localeCompare(b, locale));
  const matching = entries
    .filter((e) => (actor ? (e.actor?.name ?? system) === actor : true))
    .filter((e) => !query || fold(`${e.actor?.name ?? system} ${e.summary} ${e.action} ${e.target?.label ?? ""} ${e.ip ?? ""}`).includes(fold(query)))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const counts = Object.fromEntries((["create", "update", "delete", "access"] as AuditKind[]).map((k) => [k, matching.filter((e) => auditKind(e.action) === k).length])) as Record<AuditKind, number>;
  const shown = matching.filter((e) => kind === "all" || auditKind(e.action) === kind);
  const page = shown.slice(0, limit);
  const days: { day: string; items: AuditEntry[] }[] = [];
  for (const e of page) {
    const d = new Date(e.at);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const last = days[days.length - 1];
    if (last?.day === key) last.items.push(e);
    else days.push({ day: key, items: [e] });
  }
  const opened = entries.find((e) => e.id === openId) ?? null;

  const exportCsv = () => {
    const csv = toCsv(
      fr ? ["date", "auteur", "action", "résumé", "cible", "adresse IP"] : ["date", "actor", "action", "summary", "target", "IP address"],
      shown.map((e) => [new Date(e.at).toISOString(), e.actor?.email ?? e.actor?.name ?? system, e.action, e.summary, e.target?.label ?? "", e.ip ?? ""]),
    );
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${exportName}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section data-slot="audit-log" aria-label={fr ? "Journal d'audit" : "Audit log"} className={cn("grid gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[200px] flex-1">
          <span className="sr-only">{fr ? "Chercher dans le journal" : "Search the log"}</span>
          <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => (setQuery(e.target.value), setLimit(pageSize))} placeholder={fr ? "Chercher une personne, une action, une adresse…" : "Search a person, an action, an address…"} className={cn(FIELD, "h-8 pl-8")} />
        </label>
        <label className="sr-only" htmlFor={`${id}-actor`}>
          {fr ? "Auteur" : "Actor"}
        </label>
        <select id={`${id}-actor`} value={actor} onChange={(e) => (setActor(e.target.value), setLimit(pageSize))} className={cn(FIELD, "h-8 w-auto min-w-[150px]")}>
          <option value="">{fr ? "Tout le monde" : "Everyone"}</option>
          {actors.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button type="button" onClick={exportCsv} disabled={shown.length === 0} className={SECONDARY}>
          <Icon.download className="size-3.5" />
          {fr ? "Exporter" : "Export"}
        </button>
      </div>
      <div role="group" aria-label={fr ? "Nature de l'action" : "Kind of action"} className="flex flex-wrap gap-1">
        {(["all", "create", "update", "delete", "access"] as const).map((k) => {
          const active = kind === k;
          const n = k === "all" ? matching.length : counts[k];
          return (
            <button
              key={k}
              type="button"
              aria-pressed={active}
              onClick={() => (setKind(k), setLimit(pageSize))}
              className={cn("inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors duration-150", FOCUS, active ? "bg-surface-3 text-foreground" : "bg-surface-1 text-muted-foreground hover:text-foreground")}
            >
              {k !== "all" && <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: KIND[k].color }} />}
              {k === "all" ? (fr ? "Tout" : "All") : fr ? KIND[k].fr : KIND[k].en}
              <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">{n}</span>
            </button>
          );
        })}
      </div>

      <p role="status" className="sr-only">
        {fr ? `${shown.length} entrée${shown.length > 1 ? "s" : ""}` : `${shown.length} entries`}
      </p>

      {days.length === 0 ? (
        <div className="rounded-xl bg-surface-1 px-6 py-10 text-center text-[13px] text-muted-foreground">{fr ? "Aucune entrée ne correspond." : "No entry matches."}</div>
      ) : (
        <div className="grid gap-4">
          {days.map((d) => (
            <section key={d.day} aria-label={dayTitle(d.items[0].at, locale)}>
              {/* The section is named by its day: a plain caption, so the log fits under any heading level. */}
              <p aria-hidden="true" className="px-1 pb-1.5 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">
                {dayTitle(d.items[0].at, locale)}
              </p>
              <ul className="grid gap-px overflow-hidden rounded-xl bg-surface-1">
                {d.items.map((e) => {
                  const k = KIND[auditKind(e.action)];
                  return (
                    <li key={e.id}>
                      <button type="button" onClick={() => setOpenId(e.id)} className={cn("flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-2/50", FOCUS)}>
                        <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-md [&_svg]:size-3" style={tone(k.color)}>
                          {k.icon}
                        </span>
                        {e.actor ? (
                          <Avatar name={e.actor.name} src={e.actor.avatar} size={22} />
                        ) : (
                          <span aria-hidden="true" className="grid size-[22px] shrink-0 place-items-center rounded-full bg-surface-3 text-muted-foreground">
                            <Icon.bolt className="size-3" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1 truncate text-[13px]">
                          <span className="font-medium">{e.actor?.name ?? system}</span> <span className="text-muted-foreground">{e.summary}</span>
                          <span className="sr-only">, {fr ? k.fr.toLowerCase() : k.en.toLowerCase()}</span>
                        </span>
                        <code className="hidden shrink-0 font-mono text-[11px] text-[var(--faint,var(--muted-foreground))] md:inline">{e.action}</code>
                        <time dateTime={new Date(e.at).toISOString()} className="w-11 shrink-0 text-right font-mono text-[11.5px] text-muted-foreground tabular-nums">
                          {clock(e.at, locale)}
                        </time>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + pageSize)} className={cn(GHOST, "justify-self-center")}>
          {fr ? `Afficher plus (${shown.length - limit})` : `Show more (${shown.length - limit})`}
        </button>
      )}

      <Dialog.Root open={opened !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/55" />
          <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(420px,100vw)] flex-col bg-surface-1 shadow-[-16px_0_40px_-20px_rgb(0_0_0/0.5)] outline-none transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] data-ending-style:translate-x-full data-starting-style:translate-x-full motion-reduce:transition-none">
            {opened && (
              <>
                <div className="flex items-start gap-3 px-5 pt-5 pb-3">
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-[15px] font-semibold tracking-[-0.01em]">
                      {opened.actor?.name ?? system} {opened.summary}
                    </Dialog.Title>
                    <Dialog.Description className="mt-1 text-[12.5px] text-muted-foreground first-letter:uppercase">
                      {dayTitle(opened.at, locale)}, {clock(opened.at, locale)}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close aria-label={fr ? "Fermer" : "Close"} className={ICON_BUTTON}>
                    <Icon.close />
                  </Dialog.Close>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
                  <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-[12.5px]">
                    <dt className="text-muted-foreground">{fr ? "Auteur" : "Actor"}</dt>
                    <dd className="truncate">{opened.actor ? `${opened.actor.name}${opened.actor.email ? ` · ${opened.actor.email}` : ""}` : system}</dd>
                    <dt className="text-muted-foreground">Action</dt>
                    <dd>
                      <code className="font-mono text-[11.5px]">{opened.action}</code>
                    </dd>
                    {opened.target && (
                      <>
                        <dt className="text-muted-foreground">{fr ? "Cible" : "Target"}</dt>
                        <dd className="truncate">
                          {opened.target.href ? (
                            <a href={opened.target.href} className="underline underline-offset-4 hover:text-primary">
                              {opened.target.label}
                            </a>
                          ) : (
                            opened.target.label
                          )}{" "}
                          <span className="text-muted-foreground">({opened.target.type})</span>
                        </dd>
                      </>
                    )}
                    {opened.ip && (
                      <>
                        <dt className="text-muted-foreground">{fr ? "Adresse IP" : "IP address"}</dt>
                        <dd className="font-mono text-[11.5px]">{opened.ip}</dd>
                      </>
                    )}
                    <dt className="text-muted-foreground">{fr ? "Horodatage" : "Timestamp"}</dt>
                    <dd className="font-mono text-[11.5px]">{new Date(opened.at).toISOString()}</dd>
                  </dl>
                  {(opened.before || opened.after) && (
                    <div className="mt-5 grid gap-2">
                      <h3 className="text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{fr ? "Changements" : "Changes"}</h3>
                      <table className="w-full text-[12.5px]">
                        <thead className="text-left text-muted-foreground">
                          <tr>
                            <th scope="col" className="py-1 pr-2 font-medium">
                              {fr ? "Champ" : "Field"}
                            </th>
                            <th scope="col" className="py-1 pr-2 font-medium">
                              {fr ? "Avant" : "Before"}
                            </th>
                            <th scope="col" className="py-1 font-medium">
                              {fr ? "Après" : "After"}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {diffFields(opened.before, opened.after).map((c) => (
                            <tr key={c.field} className="align-top">
                              <th scope="row" className="py-1.5 pr-2 text-left font-mono text-[11.5px] font-normal">
                                {c.field}
                              </th>
                              <td className="py-1.5 pr-2">
                                <span className="rounded px-1 text-[color-mix(in_oklab,var(--destructive),var(--foreground)_30%)] line-through decoration-1">{show(c.from)}</span>
                              </td>
                              <td className="py-1.5">
                                <span className="rounded px-1" style={tone("var(--brand-3)")}>
                                  {show(c.to)}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
