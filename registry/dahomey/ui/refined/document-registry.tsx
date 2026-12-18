"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { documentState, shortDate, type DocumentState, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type RegistryDocument = {
  id: string;
  name: string;
  category: string;
  owner?: string;
  /** ISO date of the current version; empty when the document is still to file. */
  filedAt?: string | null;
  /** ISO date it stops being valid; empty when it does not expire. */
  expiresAt?: string | null;
  version?: string;
  /** Earlier versions, newest first. */
  history?: { version: string; filedAt: string; by?: string }[];
  href?: string;
};

const TEXT = {
  fr: {
    title: "Registre des documents",
    filter: "Filtrer par état",
    all: "Tous",
    state: { valid: "À jour", soon: "Expire bientôt", expired: "Expiré", missing: "Manquant", permanent: "Sans échéance" } as Record<DocumentState, string>,
    doc: "Document",
    owner: "Responsable",
    version: "Version",
    expires: "Échéance",
    status: "État",
    left: (n: number) => (n === 1 ? "1 jour" : `${n} jours`),
    ago: (n: number) => (n === 1 ? "depuis 1 jour" : `depuis ${n} jours`),
    history: "Versions précédentes",
    show: (n: string) => `Voir les versions de ${n}`,
    open: (n: string) => `Ouvrir ${n}`,
    upload: "Déposer",
    uploadDoc: (n: string) => `Déposer une nouvelle version de ${n}`,
    empty: "Aucun document dans cet état.",
    health: "État du registre",
  },
  en: {
    title: "Document register",
    filter: "Filter by state",
    all: "All",
    state: { valid: "Up to date", soon: "Expires soon", expired: "Expired", missing: "Missing", permanent: "No expiry" } as Record<DocumentState, string>,
    doc: "Document",
    owner: "Owner",
    version: "Version",
    expires: "Expires",
    status: "State",
    left: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    ago: (n: number) => (n === 1 ? "for 1 day" : `for ${n} days`),
    history: "Earlier versions",
    show: (n: string) => `Show the versions of ${n}`,
    open: (n: string) => `Open ${n}`,
    upload: "File",
    uploadDoc: (n: string) => `File a new version of ${n}`,
    empty: "No document in this state.",
    health: "Register health",
  },
};

const ORDER: DocumentState[] = ["expired", "missing", "soon", "valid", "permanent"];
const COLOR: Record<DocumentState, string> = {
  expired: "var(--destructive)",
  missing: "var(--destructive)",
  soon: "var(--brand-2)",
  valid: "var(--primary)",
  permanent: "color-mix(in srgb, var(--foreground) 40%, transparent)",
};

function StateMark({ state }: { state: DocumentState }) {
  if (state === "valid") return <Rosette size={14} />;
  if (state === "permanent") return <span aria-hidden="true" className="size-3.5 rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_40%,transparent)]" />;
  if (state === "soon")
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" style={{ color: COLOR.soon }}>
        <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M8 4.8V8l2.2 1.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  return (
    <span aria-hidden="true" className={cn("grid size-3.5 place-items-center", state === "missing" ? "rounded-full shadow-[inset_0_0_0_1.5px_var(--destructive)]" : "rounded-full bg-destructive")}>
      {state === "expired" ? (
        <svg viewBox="0 0 16 16" className="size-2">
          <path d="M5 5l6 6M11 5l-6 6" stroke="var(--background)" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      ) : (
        <span className="h-px w-1.5 bg-destructive" />
      )}
    </span>
  );
}

/**
 * A register of the documents an organisation must keep (certificates, insurance, permits,
 * policies): each one's state is worked out from its dates (up to date, expires soon, expired,
 * missing, no expiry), a bar on top shows the register's health at a glance and its segments
 * filter the list, the most urgent first. Each row opens its earlier versions and offers to file
 * a new one.
 */
export function DocumentRegistry({
  documents,
  now = Date.now(),
  warnDays = 30,
  onUpload,
  locale = "fr",
  title,
  className,
}: {
  documents: RegistryDocument[];
  now?: Date | number;
  /** Days before expiry when a document counts as expiring soon. */
  warnDays?: number;
  onUpload?: (doc: RegistryDocument) => void;
  locale?: Locale;
  title?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const ids = React.useId();
  const [filter, setFilter] = React.useState<DocumentState | "">("");
  const [open, setOpen] = React.useState<string | null>(null);
  const rows = documents
    .map((d) => ({ doc: d, ...documentState(d, now, warnDays) }))
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || (a.daysLeft ?? 1e9) - (b.daysLeft ?? 1e9));
  const counts = Object.fromEntries(ORDER.map((s) => [s, rows.filter((r) => r.state === s).length])) as Record<DocumentState, number>;
  const shown = rows.filter((r) => !filter || r.state === filter);

  return (
    <section aria-labelledby={`${ids}-h`} className={cn("@container grid gap-4 text-foreground", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`${ids}-h`} className="text-[16px] font-semibold tracking-[-0.015em]">
          {title ?? t.title}
        </h3>
        <p className="font-mono text-[11px] text-muted-foreground tabular-nums">{documents.length}</p>
      </div>

      {/* The health bar: one segment per state, sized by its count. */}
      <div aria-hidden="true" className="flex h-2 gap-[2px] overflow-hidden rounded-full">
        {ORDER.filter((s) => counts[s]).map((s) => (
          <span key={s} className={cn("h-full transition-opacity", filter && filter !== s && "opacity-25")} style={{ flex: counts[s], background: COLOR[s] }} />
        ))}
      </div>
      <div role="group" aria-label={t.filter} className="flex flex-wrap gap-1.5">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter("")} className={cn(CHIP, !filter ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}>
          {t.all}
          <span className="font-mono text-[10.5px] tabular-nums opacity-70">{documents.length}</span>
        </button>
        {ORDER.filter((s) => counts[s]).map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(filter === s ? "" : s)} className={cn(CHIP, filter === s ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}>
            <span aria-hidden="true" className="size-[7px] rotate-45" style={{ background: COLOR[s] }} />
            {t.state[s]}
            <span className="font-mono text-[10.5px] tabular-nums opacity-70">{counts[s]}</span>
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="grid overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]">
          {shown.map(({ doc, state, daysLeft }) => {
            const isOpen = open === doc.id;
            return (
              <li key={doc.id} className="border-b border-[color-mix(in_srgb,var(--foreground)_7%,transparent)] last:border-b-0">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 @[40rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto]">
                  <div className="grid min-w-0 gap-0.5">
                    <p className="truncate text-[14px] font-medium">
                      {doc.href ? (
                        <a href={doc.href} aria-label={t.open(doc.name)} className={cn("rounded hover:underline", FOCUS)}>
                          {doc.name}
                        </a>
                      ) : (
                        doc.name
                      )}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted-foreground">
                      {doc.category}
                      {doc.version ? ` · v${doc.version}` : ""}
                      {doc.owner ? <span className="@[40rem]:hidden"> · {doc.owner}</span> : null}
                    </p>
                  </div>
                  <p className="hidden truncate text-[12.5px] text-muted-foreground @[40rem]:block">{doc.owner}</p>
                  <div className="col-start-1 row-start-2 flex items-center gap-2 text-[12.5px] @[40rem]:col-start-3 @[40rem]:row-start-1">
                    <StateMark state={state} />
                    <span className={cn(state === "expired" || state === "missing" ? "text-destructive" : "text-foreground")}>{t.state[state]}</span>
                    {doc.expiresAt && state !== "missing" ? (
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {state === "expired" ? t.ago(-(daysLeft ?? 0) || 1) : state === "soon" ? t.left(daysLeft ?? 0) : shortDate(doc.expiresAt, locale)}
                      </span>
                    ) : null}
                  </div>
                  <div className="col-start-2 row-span-2 row-start-1 flex items-center gap-1 @[40rem]:col-start-4 @[40rem]:row-span-1">
                    {onUpload ? (
                      <button type="button" onClick={() => onUpload(doc)} aria-label={t.uploadDoc(doc.name)} className={cn("h-8 rounded-md px-2.5 text-[12.5px] text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", state === "expired" || state === "missing" ? "bg-[var(--surface-2,var(--muted))] text-foreground" : "", FOCUS)}>
                        {t.upload}
                      </button>
                    ) : null}
                    {doc.history?.length ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`${ids}-${doc.id}`}
                        aria-label={t.show(doc.name)}
                        onClick={() => setOpen(isOpen ? null : doc.id)}
                        className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
                      >
                        <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3 transition-transform motion-reduce:transition-none", isOpen && "rotate-180")}>
                          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    ) : (
                      <span aria-hidden="true" className="size-8" />
                    )}
                  </div>
                </div>
                {doc.history?.length ? (
                  <div id={`${ids}-${doc.id}`} hidden={!isOpen} className="px-4 pb-3">
                    <p className="mb-1.5 font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.history}</p>
                    <ol className="grid gap-1 border-l border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] pl-3">
                      {doc.history.map((h) => (
                        <li key={h.version} className="flex flex-wrap gap-x-3 font-mono text-[11.5px] text-muted-foreground tabular-nums">
                          <span className="text-foreground">v{h.version}</span>
                          <span>{shortDate(h.filedAt, locale)}</span>
                          {h.by ? <span className="font-sans">{h.by}</span> : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl bg-[var(--surface-1,var(--card))] px-4 py-8 text-center text-[13.5px] text-muted-foreground">{t.empty}</p>
      )}
    </section>
  );
}

const CHIP = "flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] transition-colors";
