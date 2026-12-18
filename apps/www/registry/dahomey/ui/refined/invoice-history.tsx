"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { moneyExact, shortDate, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type InvoiceStatus = "paid" | "open" | "failed" | "refunded";
export type HistoryInvoice = { id: string; number: string; /** ISO date. */ date: string; /** Minor units. */ amount: number; status: InvoiceStatus; description?: string; href?: string };

const TEXT = {
  fr: {
    title: "Historique de facturation",
    year: "Année",
    all: "Toutes",
    date: "Date",
    number: "N°",
    item: "Objet",
    amount: "Montant",
    status: "Statut",
    file: "Fichier",
    download: (n: string) => `Télécharger la facture ${n}`,
    sortAsc: "trier de la plus ancienne à la plus récente",
    sortDesc: "trier de la plus récente à la plus ancienne",
    paidTotal: "Payé sur la période",
    due: "Reste dû",
    empty: "Aucune facture sur cette période.",
    s: { paid: "Payée", open: "À payer", failed: "Échouée", refunded: "Remboursée" },
  },
  en: {
    title: "Billing history",
    year: "Year",
    all: "All",
    date: "Date",
    number: "No.",
    item: "Item",
    amount: "Amount",
    status: "Status",
    file: "File",
    download: (n: string) => `Download invoice ${n}`,
    sortAsc: "sort oldest first",
    sortDesc: "sort newest first",
    paidTotal: "Paid in the period",
    due: "Still due",
    empty: "No invoice in this period.",
    s: { paid: "Paid", open: "Due", failed: "Failed", refunded: "Refunded" },
  },
};

function StatusMark({ status, label }: { status: InvoiceStatus; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12.5px]", status === "failed" ? "text-destructive" : status === "paid" ? "text-foreground" : "text-muted-foreground")}>
      {status === "paid" ? (
        <Rosette size={14} />
      ) : status === "failed" ? (
        <span aria-hidden="true" className="grid size-3.5 place-items-center rounded-full bg-destructive">
          <svg viewBox="0 0 16 16" className="size-2">
            <path d="M5 5l6 6M11 5l-6 6" stroke="var(--background)" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
      ) : status === "open" ? (
        <span aria-hidden="true" className="size-3.5 rounded-full shadow-[inset_0_0_0_1.5px_var(--brand-2,var(--primary))]" />
      ) : (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
          <path d="M5 4L2.5 6.5 5 9M2.5 6.5H10a3.5 3.5 0 010 7H7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {label}
    </span>
  );
}

/**
 * A billing history: the invoices of an account by year, newest first (the date header sorts),
 * each with its status mark (the rosette for paid), its amount and a download button. Above,
 * what was paid in the period and what is still due. A real table on wide screens; on narrow ones
 * each row becomes a two-line card, read in the same order.
 */
export function InvoiceHistory({
  invoices,
  currency = "EUR",
  onDownload,
  locale = "fr",
  title,
  className,
}: {
  invoices: HistoryInvoice[];
  currency?: string;
  /** Called for invoices without href. */
  onDownload?: (invoice: HistoryInvoice) => void;
  locale?: Locale;
  title?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const years = [...new Set(invoices.map((i) => i.date.slice(0, 4)))].sort().reverse();
  const [year, setYear] = React.useState(years[0] ?? "");
  const [desc, setDesc] = React.useState(true);
  const rows = invoices
    .filter((i) => !year || i.date.startsWith(year))
    .sort((a, b) => (desc ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  const paid = rows.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0);
  const due = rows.filter((r) => r.status === "open" || r.status === "failed").reduce((s, r) => s + r.amount, 0);
  const m = (n: number) => moneyExact(n, currency, locale);
  const ids = React.useId();

  const download = (inv: HistoryInvoice) =>
    inv.href ? (
      <a href={inv.href} download aria-label={t.download(inv.number)} className={cn(DL, FOCUS)}>
        <DownloadIcon />
      </a>
    ) : (
      <button type="button" aria-label={t.download(inv.number)} onClick={() => onDownload?.(inv)} className={cn(DL, FOCUS)}>
        <DownloadIcon />
      </button>
    );

  return (
    <section aria-labelledby={`${ids}-h`} className={cn("@container grid gap-4 text-foreground", className)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 id={`${ids}-h`} className="text-[16px] font-semibold tracking-[-0.015em]">
          {title ?? t.title}
        </h3>
        <div role="group" aria-label={t.year} className="flex gap-1">
          {[...years, ""].map((y) => (
            <button
              key={y || "all"}
              type="button"
              aria-pressed={year === y}
              onClick={() => setYear(y)}
              className={cn("h-7 rounded-md px-2.5 font-mono text-[12px] tabular-nums transition-colors", year === y ? "bg-foreground text-background" : "bg-[var(--surface-2,var(--muted))] text-muted-foreground hover:text-foreground", FOCUS)}
            >
              {y || t.all}
            </button>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
        <div className="grid gap-0.5 bg-[var(--surface-1,var(--card))] px-4 py-3">
          <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.paidTotal}</dt>
          <dd className="text-[20px] font-semibold tracking-[-0.03em] tabular-nums">{m(paid)}</dd>
        </div>
        <div className="grid gap-0.5 bg-[var(--surface-1,var(--card))] px-4 py-3">
          <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.due}</dt>
          <dd className={cn("text-[20px] font-semibold tracking-[-0.03em] tabular-nums", due > 0 && "text-destructive")}>{m(due)}</dd>
        </div>
      </dl>

      {rows.length === 0 ? (
        <p className="rounded-lg bg-[var(--surface-1,var(--card))] px-4 py-8 text-center text-[13.5px] text-muted-foreground">{t.empty}</p>
      ) : (
        <table className="w-full text-[13.5px]">
          <thead className="sr-only @[36rem]:not-sr-only">
            <tr className="border-b border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] text-left font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              <th scope="col" aria-sort={desc ? "descending" : "ascending"} className="py-2 pr-3 font-normal">
                <button type="button" onClick={() => setDesc((d) => !d)} aria-label={`${t.date}, ${desc ? t.sortAsc : t.sortDesc}`} className={cn("inline-flex items-center gap-1 rounded uppercase hover:text-foreground", FOCUS)}>
                  {t.date}
                  <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-3 transition-transform motion-reduce:transition-none", !desc && "rotate-180")}>
                    <path d="M8 3v10M4.5 9.5L8 13l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </th>
              <th scope="col" className="py-2 pr-3 font-normal">{t.number}</th>
              <th scope="col" className="py-2 pr-3 font-normal">{t.item}</th>
              <th scope="col" className="py-2 pr-3 text-right font-normal">{t.amount}</th>
              <th scope="col" className="py-2 pr-3 font-normal">{t.status}</th>
              <th scope="col" className="py-2 text-right font-normal">
                <span className="sr-only">{t.file}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((inv) => (
              <tr
                key={inv.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-0.5 border-b border-[color-mix(in_srgb,var(--foreground)_7%,transparent)] py-3 @[36rem]:table-row @[36rem]:py-0"
              >
                <td className="order-3 col-start-1 font-mono text-[11.5px] text-muted-foreground tabular-nums @[36rem]:py-3 @[36rem]:pr-3 @[36rem]:text-[12.5px] @[36rem]:text-foreground">
                  <time dateTime={inv.date}>{shortDate(inv.date, locale)}</time>
                  <span className="@[36rem]:hidden"> · {inv.number}</span>
                </td>
                <td className="hidden font-mono text-[12px] text-muted-foreground @[36rem]:table-cell @[36rem]:py-3 @[36rem]:pr-3">{inv.number}</td>
                <td className="order-1 col-start-1 truncate @[36rem]:max-w-[16rem] @[36rem]:py-3 @[36rem]:pr-3">{inv.description ?? "—"}</td>
                <td className="order-2 col-start-2 row-start-1 text-right font-medium tabular-nums @[36rem]:py-3 @[36rem]:pr-3">{m(inv.amount)}</td>
                <td className="order-4 col-start-2 row-start-2 justify-self-end @[36rem]:py-3 @[36rem]:pr-3">
                  <StatusMark status={inv.status} label={t.s[inv.status]} />
                </td>
                <td className="col-start-3 row-span-2 row-start-1 text-right @[36rem]:py-2">{download(inv)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

const DL = "inline-grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground";

function DownloadIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
      <path d="M8 2.5v7.5M5 7l3 3 3-3M3 12.5h10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
