/*
 * The statement of applicability (ISO/IEC 27001, 6.1.3 d): for each control, whether it applies,
 * why (regulation, contract, good practice, risk assessment), how mature it is, and the
 * justification of every exclusion. It says what each line still lacks before it can be
 * published and exports to CSV. Columns after probo's statement of applicability (github.com/getprobo/probo, MIT, © 2025 Probo Inc).
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { fold, MATURITY_LEVELS, SOA_REASONS, soaIssues, soaSummary, soaToCsv, toggleReason, updateSoaEntry, type MaturityLevel, type SoaEntry, type SoaIssue, type SoaReason } from "@/components/dahomey/compliance/compliance-core";
import { FIELD, FOCUS, Icon, LABEL, LiveRegion, Rosette, SECONDARY, Segmented, tone, useControllableState } from "@/components/dahomey/compliance/compliance-ui";

export type SoaTableLabels = {
  caption: string;
  search: string;
  filter: string;
  filters: { all: string; applicable: string; excluded: string; todo: string };
  columns: { ref: string; control: string; applicable: string; reasons: string; maturity: string; justification: string };
  yes: string;
  no: string;
  undecided: string;
  reasons: Record<SoaReason, string>;
  maturity: Record<MaturityLevel, string>;
  justificationExcluded: string;
  justificationApplied: string;
  addNote: string;
  issues: Record<SoaIssue, string>;
  ready: string;
  remaining: (n: number) => string;
  stats: { applicable: string; excluded: string; undecided: string; implemented: string };
  exportCsv: string;
  empty: string;
  applicableOf: (ref: string) => string;
  reasonsOf: (ref: string) => string;
  maturityOf: (ref: string) => string;
  justificationOf: (ref: string) => string;
  changed: (ref: string) => string;
  fileName: string;
};

const FR: SoaTableLabels = {
  caption: "Déclaration d'applicabilité",
  search: "Chercher un contrôle",
  filter: "Filtrer les contrôles",
  filters: { all: "Tous", applicable: "Applicables", excluded: "Exclus", todo: "À compléter" },
  columns: { ref: "Réf.", control: "Contrôle", applicable: "Applicable", reasons: "Raisons", maturity: "Maturité", justification: "Justification" },
  yes: "Oui",
  no: "Non",
  undecided: "À décider",
  reasons: { regulatory: "Réglementaire", contractual: "Contractuelle", "best-practice": "Bonne pratique", risk: "Analyse de risques" },
  maturity: { none: "Aucune", initial: "Initiale", managed: "Gérée", defined: "Définie", quantitative: "Mesurée", optimizing: "Optimisée" },
  justificationExcluded: "Pourquoi ce contrôle est exclu",
  justificationApplied: "Comment il s'applique (facultatif)",
  addNote: "Préciser comment il s'applique",
  issues: { undecided: "Dire s'il s'applique", "missing-justification": "Justifier l'exclusion", "missing-reason": "Donner au moins une raison" },
  ready: "Prête à publier",
  remaining: (n) => `${n} ligne${n > 1 ? "s" : ""} à compléter`,
  stats: { applicable: "applicables", excluded: "exclus", undecided: "à décider", implemented: "gérés ou mieux" },
  exportCsv: "Exporter en CSV",
  empty: "Aucun contrôle ne correspond.",
  applicableOf: (r) => `${r} applicable`,
  reasonsOf: (r) => `Raisons de ${r}`,
  maturityOf: (r) => `Maturité de ${r}`,
  justificationOf: (r) => `Justification de ${r}`,
  changed: (r) => `${r} modifié`,
  fileName: "declaration-applicabilite.csv",
};

const EN: SoaTableLabels = {
  caption: "Statement of applicability",
  search: "Search a control",
  filter: "Filter controls",
  filters: { all: "All", applicable: "Applicable", excluded: "Excluded", todo: "To complete" },
  columns: { ref: "Ref.", control: "Control", applicable: "Applies", reasons: "Reasons", maturity: "Maturity", justification: "Justification" },
  yes: "Yes",
  no: "No",
  undecided: "Undecided",
  reasons: { regulatory: "Regulatory", contractual: "Contractual", "best-practice": "Best practice", risk: "Risk assessment" },
  maturity: { none: "None", initial: "Initial", managed: "Managed", defined: "Defined", quantitative: "Measured", optimizing: "Optimizing" },
  justificationExcluded: "Why this control is excluded",
  justificationApplied: "How it applies (optional)",
  addNote: "Say how it applies",
  issues: { undecided: "Say whether it applies", "missing-justification": "Justify the exclusion", "missing-reason": "Give at least one reason" },
  ready: "Ready to publish",
  remaining: (n) => `${n} line${n > 1 ? "s" : ""} to complete`,
  stats: { applicable: "applicable", excluded: "excluded", undecided: "undecided", implemented: "managed or better" },
  exportCsv: "Export as CSV",
  empty: "No control matches.",
  applicableOf: (r) => `${r} applies`,
  reasonsOf: (r) => `Reasons for ${r}`,
  maturityOf: (r) => `Maturity of ${r}`,
  justificationOf: (r) => `Justification of ${r}`,
  changed: (r) => `${r} changed`,
  fileName: "statement-of-applicability.csv",
};

type Filter = "all" | "applicable" | "excluded" | "todo";

/** The width of an element, followed as it changes (0 before the first layout). */
function useWidth<E extends HTMLElement>(): [React.RefObject<E | null>, number] {
  const ref = React.useRef<E>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export type SoaTableProps = {
  entries?: SoaEntry[];
  defaultEntries?: SoaEntry[];
  onEntriesChange?: (entries: SoaEntry[]) => void;
  readOnly?: boolean;
  /** Called with the CSV text; without it, the export downloads a file. */
  onExport?: (csv: string) => void;
  locale?: "fr" | "en";
  labels?: Partial<SoaTableLabels>;
  className?: string;
};

/** An editable statement of applicability: a table on wide containers, cards on narrow ones. */
export function SoaTable({ entries: entriesProp, defaultEntries = [], onEntriesChange, readOnly = false, onExport, locale = "fr", labels, className }: SoaTableProps) {
  const t = { ...(locale === "en" ? EN : FR), ...labels };
  const [entries, setEntries] = useControllableState(entriesProp, defaultEntries, onEntriesChange);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [message, setMessage] = React.useState("");
  const [ref, width] = useWidth<HTMLDivElement>();
  const wide = width === 0 || width >= 860;

  const summary = soaSummary(entries);
  const q = fold(query.trim());
  const visible = entries.filter((e) => {
    if (filter === "applicable" && e.applicable !== true) return false;
    if (filter === "excluded" && e.applicable !== false) return false;
    if (filter === "todo" && soaIssues(e).length === 0) return false;
    return !q || [e.ref, e.title, e.section ?? "", e.justification ?? ""].some((s) => fold(s).includes(q));
  });

  const update = (e: SoaEntry, patch: Partial<Omit<SoaEntry, "id">>, announce = true) => {
    setEntries(updateSoaEntry(entries, e.id, patch));
    if (announce) setMessage(t.changed(e.ref));
  };

  const exportCsv = () => {
    const csv = soaToCsv(entries, {
      columns: [t.columns.ref, t.columns.control, LABEL_SECTION[locale], t.columns.applicable, t.columns.reasons, t.columns.maturity, t.columns.justification],
      yes: t.yes,
      no: t.no,
      undecided: t.undecided,
      reasons: t.reasons,
      maturity: t.maturity,
    });
    if (onExport) return onExport(csv);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = t.fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: t.filters.all, count: summary.total },
    { value: "applicable", label: t.filters.applicable, count: summary.applicable },
    { value: "excluded", label: t.filters.excluded, count: summary.excluded },
    { value: "todo", label: t.filters.todo, count: summary.issues },
  ];

  return (
    <div ref={ref} data-slot="soa-table" className={cn("grid grid-cols-[minmax(0,1fr)] gap-3 text-foreground", className)}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-surface-1 px-4 py-3">
        <p className="flex items-center gap-2 text-[13px] font-medium">
          {summary.ready ? <Rosette size={16} /> : <Icon.warning className="size-4 text-[color-mix(in_oklab,var(--brand-2),var(--foreground)_30%)]" />}
          {summary.ready ? t.ready : t.remaining(summary.issues)}
        </p>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
          {(
            [
              ["applicable", summary.applicable],
              ["excluded", summary.excluded],
              ["undecided", summary.undecided],
              ["implemented", summary.implemented],
            ] as const
          ).map(([k, n]) => (
            <div key={k} className="flex items-baseline gap-1">
              <dt className="sr-only">{t.stats[k]}</dt>
              <dd className="font-mono text-foreground tabular-nums">{n}</dd>
              <span aria-hidden="true">{t.stats[k]}</span>
            </div>
          ))}
        </dl>
        <button type="button" onClick={exportCsv} className={cn(SECONDARY, "ml-auto")}>
          <Icon.download className="size-3.5" />
          {t.exportCsv}
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{t.search}</span>
          <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className={cn(FIELD, "pl-8")} />
        </label>
        <Segmented value={filter} options={filters} onValueChange={setFilter} label={t.filter} />
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl bg-surface-1 px-4 py-8 text-center text-[13px] text-muted-foreground">{t.empty}</p>
      ) : wide ? (
        <div className="overflow-x-auto rounded-xl bg-surface-1">
          <table className="w-full border-collapse text-left text-[13px]">
            <caption className="sr-only">{t.caption}</caption>
            <thead>
              <tr className={cn(LABEL, "[&>th]:px-3 [&>th]:pt-3 [&>th]:pb-2 [&>th]:font-semibold")}>
                <th scope="col" className="w-16">
                  {t.columns.ref}
                </th>
                <th scope="col">{t.columns.control}</th>
                <th scope="col" className="w-[118px]">
                  {t.columns.applicable}
                </th>
                <th scope="col" className="w-[212px]">
                  {t.columns.reasons}
                </th>
                <th scope="col" className="w-[124px]">
                  {t.columns.maturity}
                </th>
                <th scope="col" className="w-[26%]">
                  {t.columns.justification}
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((e) => (
                <tr key={e.id} className="align-top transition-colors duration-150 hover:bg-surface-2/40 motion-reduce:transition-none [&>td]:px-3 [&>td]:py-2.5 [&:not(:last-child)>td]:shadow-[inset_0_-1px_0_var(--border)]">
                  <td className="pt-3.5 font-mono text-[12px] text-muted-foreground tabular-nums">{e.ref}</td>
                  <th scope="row" className="pt-3 text-left font-medium">
                    <span className="block leading-snug">{e.title}</span>
                    {e.section && <span className="mt-0.5 block text-[12px] font-normal text-muted-foreground">{e.section}</span>}
                    <IssueNote entry={e} t={t} />
                  </th>
                  <td>
                    <Applicable entry={e} readOnly={readOnly} t={t} onChange={(v) => update(e, { applicable: v })} />
                  </td>
                  <td>
                    <Reasons entry={e} readOnly={readOnly} t={t} onToggle={(r) => update(e, { reasons: toggleReason(e.reasons, r) })} />
                  </td>
                  <td>
                    <Maturity entry={e} readOnly={readOnly} t={t} onChange={(m) => update(e, { maturity: m })} />
                  </td>
                  <td>
                    <Justification entry={e} readOnly={readOnly} t={t} onChange={(j) => update(e, { justification: j }, false)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul aria-label={t.caption} className="grid gap-1.5">
          {visible.map((e) => (
            <li key={e.id} className="grid gap-3 rounded-xl bg-surface-1 p-3.5">
              <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                <div className="grid min-w-[min(100%,16rem)] flex-1 gap-1.5">
                  <p className="flex items-baseline gap-2">
                    <span className="w-9 shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums">{e.ref}</span>
                    <span className="text-[13.5px] leading-snug font-medium">{e.title}</span>
                  </p>
                  <div className="-mt-1.5 pl-11 empty:hidden">
                    <IssueNote entry={e} t={t} />
                  </div>
                </div>
                {e.applicable !== false && (
                  <div className="ml-auto pl-11 sm:pl-0">
                    <Maturity entry={e} readOnly={readOnly} t={t} onChange={(m) => update(e, { maturity: m })} />
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Applicable entry={e} readOnly={readOnly} t={t} onChange={(v) => update(e, { applicable: v })} />
                {e.applicable !== false && <Reasons entry={e} readOnly={readOnly} t={t} onToggle={(r) => update(e, { reasons: toggleReason(e.reasons, r) })} />}
              </div>
              <Justification entry={e} readOnly={readOnly} t={t} onChange={(j) => update(e, { justification: j }, false)} />
            </li>
          ))}
        </ul>
      )}
      <LiveRegion message={message} />
    </div>
  );
}

const LABEL_SECTION = { fr: "Chapitre", en: "Section" } as const;

function IssueNote({ entry, t }: { entry: SoaEntry; t: SoaTableLabels }) {
  const issues = soaIssues(entry);
  if (!issues.length) return null;
  return (
    <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium" style={tone("var(--brand-2)")}>
      <Icon.warning className="size-3" />
      {t.issues[issues[0]]}
    </span>
  );
}

function Applicable({ entry, readOnly, t, onChange }: { entry: SoaEntry; readOnly: boolean; t: SoaTableLabels; onChange: (v: boolean) => void }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  if (readOnly)
    return (
      <span className="inline-flex h-7 items-center gap-1.5 text-[13px]">
        {entry.applicable === true ? <Rosette size={14} /> : entry.applicable === false ? <Icon.ban className="size-3.5 text-muted-foreground" /> : null}
        {entry.applicable === null ? t.undecided : entry.applicable ? t.yes : t.no}
      </span>
    );
  const options = [
    { v: true, label: t.yes },
    { v: false, label: t.no },
  ];
  // Roving focus: the checked option, or the first one while nothing is decided.
  const focusable = entry.applicable === null ? 0 : entry.applicable ? 0 : 1;
  return (
    <div role="radiogroup" aria-label={t.applicableOf(entry.ref)} className="inline-flex h-8 items-center gap-0.5 rounded-md bg-surface-2 p-0.5">
      {options.map((o, i) => {
        const on = entry.applicable === o.v;
        return (
          <button
            key={o.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={i === focusable ? 0 : -1}
            onClick={() => onChange(o.v)}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
              e.preventDefault();
              const next = 1 - i;
              onChange(options[next].v);
              refs.current[next]?.focus();
            }}
            className={cn(
              FOCUS,
              "h-7 min-w-11 cursor-pointer rounded-[5px] px-2.5 text-[12px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none",
              on && o.v && "bg-primary text-primary-foreground hover:text-primary-foreground",
              on && !o.v && "bg-surface-1 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Reasons({ entry, readOnly, t, onToggle }: { entry: SoaEntry; readOnly: boolean; t: SoaTableLabels; onToggle: (r: SoaReason) => void }) {
  if (entry.applicable === false) return <span className="inline-flex h-7 items-center text-[13px] text-muted-foreground">—</span>;
  if (readOnly)
    return (
      <span className="flex flex-wrap gap-1 pt-1">
        {entry.reasons.map((r) => (
          <span key={r} className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 text-[11.5px] font-medium">
            {t.reasons[r]}
          </span>
        ))}
      </span>
    );
  return (
    <div role="group" aria-label={t.reasonsOf(entry.ref)} className="flex flex-wrap gap-1">
      {SOA_REASONS.map((r) => {
        const on = entry.reasons.includes(r);
        return (
          <button
            key={r}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(r)}
            className={cn(
              FOCUS,
              "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium transition-colors duration-150 motion-reduce:transition-none",
              on ? "bg-[color-mix(in_oklab,var(--primary)_18%,transparent)] text-foreground" : "bg-surface-2 text-muted-foreground hover:text-foreground",
            )}
          >
            {t.reasons[r]}
          </button>
        );
      })}
    </div>
  );
}

function Maturity({ entry, readOnly, t, onChange }: { entry: SoaEntry; readOnly: boolean; t: SoaTableLabels; onChange: (m: MaturityLevel) => void }) {
  const level = MATURITY_LEVELS.indexOf(entry.maturity);
  const dots = (
    <span aria-hidden="true" className="flex gap-0.5">
      {MATURITY_LEVELS.slice(1).map((m, i) => (
        <span key={m} className={cn("h-2.5 w-1 rounded-full", i < level ? "bg-primary" : "bg-surface-3")} />
      ))}
    </span>
  );
  if (readOnly || entry.applicable === false)
    return (
      <span className={cn("inline-flex h-8 items-center gap-2 text-[13px]", entry.applicable === false && "text-muted-foreground")}>
        {dots}
        {entry.applicable === false ? "—" : t.maturity[entry.maturity]}
      </span>
    );
  return (
    <span className="relative inline-flex w-[150px] max-w-full items-center">
      <span className="pointer-events-none absolute left-2.5">{dots}</span>
      <select aria-label={t.maturityOf(entry.ref)} value={entry.maturity} onChange={(e) => onChange(e.target.value as MaturityLevel)} className={cn(FIELD, "h-8 cursor-pointer appearance-none pr-7 pl-[46px] text-[12.5px]")}>
        {MATURITY_LEVELS.map((m) => (
          <option key={m} value={m}>
            {t.maturity[m]}
          </option>
        ))}
      </select>
      <Icon.chevronDown className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
    </span>
  );
}

function Justification({ entry, readOnly, t, onChange }: { entry: SoaEntry; readOnly: boolean; t: SoaTableLabels; onChange: (j: string) => void }) {
  const excluded = entry.applicable === false;
  const missing = soaIssues(entry).includes("missing-justification");
  const [open, setOpen] = React.useState(false);
  const area = React.useRef<HTMLTextAreaElement>(null);
  if (readOnly) return <p className="pt-1.5 text-[13px] leading-relaxed text-muted-foreground">{entry.justification || "—"}</p>;
  if (!excluded && !entry.justification && !open)
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => area.current?.focus());
        }}
        className={cn(FOCUS, "inline-flex h-7 w-fit cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-[12.5px] text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground motion-reduce:transition-none")}
      >
        <Icon.pen className="size-3.5" />
        {t.addNote}
        <span className="sr-only"> · {entry.ref}</span>
      </button>
    );
  return (
    <textarea
      ref={area}
      aria-label={t.justificationOf(entry.ref)}
      aria-invalid={missing || undefined}
      required={excluded}
      rows={2}
      maxLength={2000}
      value={entry.justification ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={excluded ? t.justificationExcluded : t.justificationApplied}
      className={cn(FIELD, "h-auto min-h-[60px] resize-y py-2 leading-snug")}
    />
  );
}
