"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type LedgerEntry = {
  /** YYYY-MM-DD. */
  date: string;
  /** Journal code: « VT » sales, « AC » purchases, « BQ » bank… */
  journal: string;
  /** Entry number, shared by the lines of one entry. */
  number: string;
  account: string;
  accountLabel?: string;
  label: string;
  /** Piece reference: the invoice number. */
  piece?: string;
  /** In minor units (cents). */
  debit: number;
  credit: number;
};
export type PeriodKind = "month" | "quarter" | "year";
export type ExportFormat = "csv" | "fec";

/** The key of the period a date falls in: « 2026-11 », « 2026-T4 », « 2026 ». */
export function periodKey(date: string, kind: PeriodKind): string {
  const y = date.slice(0, 4);
  const m = +date.slice(5, 7);
  return kind === "month" ? date.slice(0, 7) : kind === "quarter" ? `${y}-T${Math.ceil(m / 3)}` : y;
}

/** Every period the entries cover, newest first. */
export function periodsOf(entries: LedgerEntry[], kind: PeriodKind): string[] {
  return [...new Set(entries.map((e) => periodKey(e.date, kind)))].sort().reverse();
}

/** Debit and credit totals, and whether they match. */
export function balance(entries: LedgerEntry[]) {
  const debit = entries.reduce((n, e) => n + e.debit, 0);
  const credit = entries.reduce((n, e) => n + e.credit, 0);
  return { debit, credit, gap: debit - credit, balanced: debit === credit };
}

const amount = (minor: number) => (minor / 100).toFixed(2).replace(".", ",");
/**
 * A text cell made safe for spreadsheets: a cell that starts like a formula (= + - @, tab, CR)
 * gets a leading quote so it is read as text, then the cell is quoted when it holds ; " CR or LF.
 */
export function csvText(value: string): string {
  const s = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** A semicolon CSV with French decimals, one line per entry line. */
export function toCsv(entries: LedgerEntry[]): string {
  const head = "Date;Journal;N° écriture;Compte;Libellé du compte;Libellé;Pièce;Débit;Crédit";
  // Text cells go through the guard; amounts are numbers we format ourselves, so negatives stay numbers.
  const lines = entries.map((e) => [...[e.date, e.journal, e.number, e.account, e.accountLabel ?? "", e.label, e.piece ?? ""].map(csvText), amount(e.debit), amount(e.credit)].join(";"));
  return [head, ...lines].join("\r\n");
}

const FEC_COLUMNS = ["JournalCode", "JournalLib", "EcritureNum", "EcritureDate", "CompteNum", "CompteLib", "CompAuxNum", "CompAuxLib", "PieceRef", "PieceDate", "EcritureLib", "Debit", "Credit", "EcritureLet", "DateLet", "ValidDate", "Montantdevise", "Idevise"];

/** A file in the French FEC layout: 18 tab-separated columns, dates as YYYYMMDD, French decimals. */
export function toFec(entries: LedgerEntry[], journals: Record<string, string> = {}): string {
  const d = (iso: string) => iso.replace(/-/g, "");
  const clean = (s: string) => s.replace(/[\t\r\n]+/g, " ");
  const lines = entries.map((e) =>
    [e.journal, journals[e.journal] ?? e.journal, e.number, d(e.date), e.account, e.accountLabel ?? "", "", "", e.piece ?? "", d(e.date), e.label, amount(e.debit), amount(e.credit), "", "", d(e.date), "", ""].map((v) => clean(String(v))).join("\t"),
  );
  return [FEC_COLUMNS.join("\t"), ...lines].join("\r\n");
}

/**
 * The accounting export of a billing screen: pick a month, a quarter or a year, a format (a
 * CSV for a spreadsheet, or the French FEC layout for an accountant), see the first lines and
 * whether debits match credits, then download. The file is built in the browser from the
 * entries you pass; nothing is sent anywhere.
 */
export function AccountingExport({
  entries,
  journals = { VT: "Ventes", AC: "Achats", BQ: "Banque" },
  currency = "EUR",
  locale = "fr-FR",
  fileName = (format: ExportFormat, period: string) => (format === "fec" ? `FEC-${period}.txt` : `ecritures-${period}.csv`),
  onExport,
  className,
}: {
  entries: LedgerEntry[];
  journals?: Record<string, string>;
  currency?: string;
  locale?: string;
  fileName?: (format: ExportFormat, period: string) => string;
  /** Called with the file once built (to log it, or to send it yourself). */
  onExport?: (file: { name: string; content: string; format: ExportFormat; period: string }) => void;
  className?: string;
}) {
  const [kind, setKind] = React.useState<PeriodKind>("month");
  const periods = React.useMemo(() => periodsOf(entries, kind), [entries, kind]);
  const [picked, setPeriod] = React.useState(periods[0] ?? "");
  const period = periods.includes(picked) ? picked : (periods[0] ?? "");
  const [format, setFormat] = React.useState<ExportFormat>("csv");
  const [said, setSaid] = React.useState("");
  const rows = entries.filter((e) => periodKey(e.date, kind) === period);
  const b = balance(rows);
  const money = (minor: number) => new Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 100);
  const ids = React.useId();

  const download = () => {
    const content = format === "fec" ? toFec(rows, journals) : toCsv(rows);
    const name = fileName(format, period);
    onExport?.({ name, content, format, period });
    if (typeof URL.createObjectURL === "function") {
      const url = URL.createObjectURL(new Blob([format === "csv" ? "\ufeff" + content : content], { type: format === "csv" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    setSaid(`${name} : ${rows.length} lignes`);
  };

  const periodName = (p: string) => {
    if (/^\d{4}-\d{2}$/.test(p)) return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${p}-01T00:00:00Z`));
    if (/^\d{4}-T\d$/.test(p)) return `${p.slice(6)}${locale.startsWith("fr") ? "e" : ""} trimestre ${p.slice(0, 4)}`.replace(/^1e/, "1er");
    return p;
  };

  const seg = (on: boolean) =>
    cn("h-8 rounded-md px-3 text-[13px] text-muted-foreground hover:text-foreground aria-pressed:bg-[var(--surface-1,var(--card))] aria-pressed:text-foreground aria-pressed:shadow-sm", on && "", FOCUS);

  return (
    <section aria-labelledby={`${ids}-t`} className={cn("@container w-full rounded-2xl bg-[var(--surface-1,var(--card))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]", className)}>
      <div className="grid gap-5 p-5 @min-[44rem]:grid-cols-[minmax(0,1fr)_auto] @min-[44rem]:items-end">
        <div>
          <h3 id={`${ids}-t`} className="text-[16px] font-semibold tracking-[-0.015em]">
            Export comptable
          </h3>
          <p className="mt-1 text-[13px] text-muted-foreground">Les écritures de la période, prêtes pour un tableur ou pour ton cabinet.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Période" className="flex rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
            {(["month", "quarter", "year"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={seg(kind === k)}>
                {k === "month" ? "Mois" : k === "quarter" ? "Trimestre" : "Année"}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor={`${ids}-p`}>
            Choisir la période
          </label>
          <select
            id={`${ids}-p`}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={cn("h-9 rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 text-[13px] capitalize first-letter:uppercase", FOCUS)}
          >
            {periods.map((p) => (
              <option key={p} value={p}>
                {periodName(p)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2 px-5 @min-[36rem]:grid-cols-2" role="radiogroup" aria-label="Format">
        {(
          [
            { id: "csv", title: "CSV pour tableur", text: "Séparateur point-virgule, décimales à virgule, s'ouvre dans Excel ou Numbers." },
            { id: "fec", title: "Fichier des écritures (FEC)", text: "Les 18 colonnes attendues par l'administration, dates AAAAMMJJ, tabulations." },
          ] as const
        ).map((f) => (
          <label
            key={f.id}
            className="relative flex cursor-pointer gap-3 rounded-xl p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:bg-[var(--surface-2,var(--muted))] has-checked:shadow-[inset_0_0_0_1.5px_var(--primary)] has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background"
          >
            <input type="radio" name={`${ids}-f`} value={f.id} checked={format === f.id} onChange={() => setFormat(f.id)} className="sr-only" />
            <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_30%,transparent)]">
              {format === f.id ? <span className="size-2 rounded-full bg-primary" /> : null}
            </span>
            <span>
              <span className="block text-[13.5px] font-medium">{f.title}</span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{f.text}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="mx-5 mt-5 overflow-x-auto rounded-xl shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
        <table className="w-full min-w-[560px] text-[12.5px]">
          <caption className="sr-only">Aperçu des premières lignes</caption>
          <thead>
            <tr className="text-left font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
              {["Date", "Jnl", "Compte", "Libellé", "Débit", "Crédit"].map((h, i) => (
                <th key={h} scope="col" className={cn("px-3 py-2 font-normal", i >= 4 && "text-right")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 6).map((e, i) => (
              <tr key={i} className="border-t border-[color-mix(in_srgb,var(--foreground)_6%,transparent)]">
                <td className="px-3 py-1.5 font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">{e.date}</td>
                <td className="px-3 py-1.5 font-mono text-[11.5px]">{e.journal}</td>
                <td className="px-3 py-1.5 font-mono text-[11.5px]">{e.account}</td>
                <td className="max-w-[220px] truncate px-3 py-1.5">{e.label}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{e.debit ? money(e.debit) : ""}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{e.credit ? money(e.credit) : ""}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] font-medium">
              <td colSpan={4} className="px-3 py-2 text-muted-foreground">
                {rows.length > 6 ? `+ ${rows.length - 6} lignes · ` : ""}
                {rows.length} lignes au total
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{money(b.debit)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{money(b.credit)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-5">
        <p className="flex items-center gap-2 text-[13px]">
          {b.balanced ? (
            <>
              <Rosette size={16} />
              Débit et crédit s&apos;équilibrent.
            </>
          ) : (
            <>
              <span aria-hidden="true" className="size-2 rotate-45 bg-destructive" />
              Écart de {money(Math.abs(b.gap))} : à vérifier avant l&apos;envoi.
            </>
          )}
        </p>
        <span className="ml-auto font-mono text-[11px] text-muted-foreground">{period ? fileName(format, period) : ""}</span>
        <button
          type="button"
          onClick={download}
          disabled={!rows.length}
          className={cn("inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40 [&_svg]:size-4", FOCUS)}
        >
          <Download />
          Télécharger
        </button>
        <p aria-live="polite" className="sr-only">
          {said}
        </p>
      </div>
    </section>
  );
}
