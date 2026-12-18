/*
 * Bank transactions. Search (accents ignored), money in or out, a category; sort by date or
 * amount; money in, money out and the balance of what is shown, rolling as filters change.
 * Each row's category is a menu. Select rows (or all shown) to categorise them at once or to
 * export them; the CSV export neutralises any cell that a spreadsheet would read as a formula.
 * Amounts are integers of minor units: the totals are exact to the cent.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  cashFlow,
  currencyExponent,
  filterTransactions,
  formatDay,
  formatMoney,
  minorToDecimal,
  safeFileName,
  sortTransactions,
  toCsv,
  type TransactionLike,
  type TransactionSort,
  type WorkLocale,
} from "@/components/dahomey/work/work-core";
import { Amount } from "@/components/dahomey/work/amount";
import { FIELD, FOCUS, GHOST, Icon, LiveRegion, PickMenu, PILL, SECONDARY, Segmented, tone, useControllableState } from "@/components/dahomey/work/work-ui";

export type Transaction = TransactionLike & {
  /** Pending: announced by the bank, not yet booked. */
  status?: "pending" | "posted";
  /** A receipt is attached. */
  receipt?: boolean;
};
export type TransactionCategory = { id: string; label: string; color?: string };

export type TransactionsLabels = {
  table: string;
  search: string;
  direction: string;
  all: string;
  in: string;
  out: string;
  balance: string;
  category: string;
  allCategories: string;
  uncategorised: string;
  date: string;
  description: string;
  amount: string;
  pending: string;
  receipt: string;
  selectAll: string;
  select: (description: string) => string;
  selected: (n: number) => string;
  categorise: string;
  export: string;
  exportSelected: (n: number) => string;
  clear: string;
  categoryOf: (description: string) => string;
  empty: string;
  csv: { date: string; description: string; counterparty: string; category: string; amount: string; currency: string; status: string };
  file: string;
  announce: { categorised: (n: number, c: string) => string; exported: (n: number) => string; sorted: (by: string, dir: "asc" | "desc") => string };
};

const LABELS: Record<WorkLocale, TransactionsLabels> = {
  fr: {
    table: "Opérations",
    search: "Chercher une opération",
    direction: "Sens",
    all: "Tout",
    in: "Entrées",
    out: "Sorties",
    balance: "Solde",
    category: "Catégorie",
    allCategories: "Toutes les catégories",
    uncategorised: "Sans catégorie",
    date: "Date",
    description: "Libellé",
    amount: "Montant",
    pending: "En attente",
    receipt: "Justificatif joint",
    selectAll: "Sélectionner les opérations affichées",
    select: (d) => `Sélectionner « ${d} »`,
    selected: (n) => `${n} sélectionnée${n > 1 ? "s" : ""}`,
    categorise: "Catégoriser",
    export: "Exporter",
    exportSelected: (n) => `Exporter ${n}`,
    clear: "Tout désélectionner",
    categoryOf: (d) => `Catégorie de « ${d} »`,
    empty: "Aucune opération ne correspond à ces filtres.",
    csv: { date: "Date", description: "Libellé", counterparty: "Tiers", category: "Catégorie", amount: "Montant", currency: "Devise", status: "Statut" },
    file: "operations",
    announce: {
      categorised: (n, c) => `${n} opération${n > 1 ? "s" : ""} classée${n > 1 ? "s" : ""} dans ${c}.`,
      exported: (n) => `${n} opération${n > 1 ? "s" : ""} exportée${n > 1 ? "s" : ""}.`,
      sorted: (b, d) => `Trié par ${b}, ${d === "asc" ? "croissant" : "décroissant"}.`,
    },
  },
  en: {
    table: "Transactions",
    search: "Search transactions",
    direction: "Direction",
    all: "All",
    in: "Money in",
    out: "Money out",
    balance: "Balance",
    category: "Category",
    allCategories: "All categories",
    uncategorised: "Uncategorised",
    date: "Date",
    description: "Description",
    amount: "Amount",
    pending: "Pending",
    receipt: "Receipt attached",
    selectAll: "Select the transactions shown",
    select: (d) => `Select “${d}”`,
    selected: (n) => `${n} selected`,
    categorise: "Categorise",
    export: "Export",
    exportSelected: (n) => `Export ${n}`,
    clear: "Clear selection",
    categoryOf: (d) => `Category of “${d}”`,
    empty: "No transaction matches these filters.",
    csv: { date: "Date", description: "Description", counterparty: "Counterparty", category: "Category", amount: "Amount", currency: "Currency", status: "Status" },
    file: "transactions",
    announce: {
      categorised: (n, c) => `${n} transaction${n === 1 ? "" : "s"} moved to ${c}.`,
      exported: (n) => `${n} transaction${n === 1 ? "" : "s"} exported.`,
      sorted: (b, d) => `Sorted by ${b}, ${d === "asc" ? "ascending" : "descending"}.`,
    },
  },
};

export type TransactionsTableProps = {
  categories: TransactionCategory[];
  transactions?: Transaction[];
  defaultTransactions?: Transaction[];
  onTransactionsChange?: (transactions: Transaction[]) => void;
  /** The account currency, for amounts and totals. */
  currency?: string;
  /** Replaces the CSV download: receives the rows to export. */
  onExport?: (rows: Transaction[]) => void;
  defaultSort?: TransactionSort;
  locale?: WorkLocale;
  labels?: Partial<TransactionsLabels>;
  className?: string;
};

const NONE = "__none";
const ALL = "__all";

export function TransactionsTable({
  categories,
  transactions: value,
  defaultTransactions = [],
  onTransactionsChange,
  currency = "EUR",
  onExport,
  defaultSort = { by: "date", dir: "desc" },
  locale = "fr",
  labels: labelsProp,
  className,
}: TransactionsTableProps) {
  const labels = { ...LABELS[locale], ...labelsProp, csv: { ...LABELS[locale].csv, ...labelsProp?.csv }, announce: { ...LABELS[locale].announce, ...labelsProp?.announce } };
  const [rows, setRows] = useControllableState(value, defaultTransactions, onTransactionsChange);
  const [query, setQuery] = React.useState("");
  const [direction, setDirection] = React.useState<"all" | "in" | "out">("all");
  const [category, setCategory] = React.useState<string>(ALL);
  const [sort, setSort] = React.useState<TransactionSort>(defaultSort);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [message, setMessage] = React.useState("");
  const allRef = React.useRef<HTMLInputElement>(null);

  const shown = sortTransactions(filterTransactions(rows, { query, direction, category: category === ALL ? null : category === NONE ? "" : category }), sort);
  const flow = cashFlow(shown);
  const picked = rows.filter((r) => selected.has(r.id));
  const shownPicked = shown.filter((r) => selected.has(r.id)).length;
  const categoryOf = (id?: string | null) => categories.find((c) => c.id === id);

  React.useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = shownPicked > 0 && shownPicked < shown.length;
  }, [shownPicked, shown.length]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const categorise = (ids: string[], to: string) => {
    const cat = to === NONE ? null : to;
    setRows((prev) => prev.map((r) => (ids.includes(r.id) ? { ...r, category: cat } : r)));
    setMessage(labels.announce.categorised(ids.length, categoryOf(cat)?.label ?? labels.uncategorised));
  };

  const exportRows = (list: Transaction[]) => {
    if (onExport) onExport(list);
    else {
      const exponent = currencyExponent(currency);
      const csv = toCsv(
        [labels.csv.date, labels.csv.description, labels.csv.counterparty, labels.csv.category, labels.csv.amount, labels.csv.currency, labels.csv.status],
        // Amounts go out as numbers built from the exact decimal: a spreadsheet sums them, never runs them.
        list.map((r) => [r.date, r.description, r.counterparty ?? "", categoryOf(r.category)?.label ?? "", Number(minorToDecimal(r.amount, exponent)), currency, r.status === "pending" ? labels.pending : ""]),
      );
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = safeFileName(`${labels.file}-${new Date().toISOString().slice(0, 10)}`, "csv");
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    setMessage(labels.announce.exported(list.length));
  };

  const sortBy = (by: TransactionSort["by"]) => {
    const next: TransactionSort = { by, dir: sort.by === by ? (sort.dir === "asc" ? "desc" : "asc") : by === "date" ? "desc" : "asc" };
    setSort(next);
    setMessage(labels.announce.sorted(by === "date" ? labels.date : labels.amount, next.dir));
  };
  const ariaSort = (by: TransactionSort["by"]) => (sort.by === by ? (sort.dir === "asc" ? "ascending" : "descending") : undefined);
  const sortIcon = (by: TransactionSort["by"]) => (sort.by !== by ? <Icon.sort className="size-3 opacity-50" /> : sort.dir === "asc" ? <Icon.sortAsc className="size-3" /> : <Icon.sortDesc className="size-3" />);

  const categoryOptions = [{ value: NONE, label: labels.uncategorised }, ...categories.map((c) => ({ value: c.id, label: c.label, icon: <span className="size-2 rounded-full" style={{ background: c.color ?? "var(--muted-foreground)" }} /> }))];
  const pill = (r: Transaction) => {
    const c = categoryOf(r.category);
    return (
      <PickMenu
        value={r.category ?? NONE}
        options={categoryOptions}
        onValueChange={(v) => categorise([r.id], v)}
        label={`${labels.categoryOf(r.description)} : ${c?.label ?? labels.uncategorised}`}
        triggerClassName={cn(PILL, "h-6 max-w-full cursor-pointer gap-1.5 px-2.5 hover:brightness-110", !c && "bg-transparent shadow-[inset_0_0_0_1px_var(--border)] [border-style:dashed]")}
      >
        {c && <span className="size-1.5 shrink-0 rounded-full" style={{ background: c.color ?? "currentColor" }} />}
        <span className="truncate">{c?.label ?? labels.uncategorised}</span>
        <Icon.chevronDown className="size-3 opacity-60" />
      </PickMenu>
    );
  };

  return (
    <div className={cn("@container grid min-w-0 gap-3", className)}>
      <div className="grid gap-2 @md:grid-cols-3">
        {(
          [
            ["in", labels.in, flow.in],
            ["out", labels.out, flow.out],
            ["net", labels.balance, flow.net],
          ] as const
        ).map(([key, label, amount]) => (
          <div key={key} className="flex min-w-0 items-baseline justify-between gap-3 rounded-xl bg-surface-1 px-3.5 py-2.5 @md:grid @md:gap-0.5 @md:py-3">
            <span className="text-[12px] text-muted-foreground">{label}</span>
            <Amount value={amount} currency={currency} locale={locale} tone={key === "net" ? "none" : "signed"} sign={key === "net" ? "auto" : "always"} className="truncate text-[15px] font-semibold tracking-[-0.01em] @xl:text-[18px]" />
          </div>
        ))}
      </div>

      {selected.size > 0 ? (
        <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-xl bg-surface-2 py-1 pr-1 pl-3.5" role="group" aria-label={labels.selected(selected.size)}>
          <span className="text-[13px] font-medium">{labels.selected(selected.size)}</span>
          <span className="text-[13px] text-muted-foreground tabular-nums">{formatMoney(picked.reduce((s, r) => s + r.amount, 0), currency, { locale })}</span>
          <span className="flex-1" />
          <PickMenu value="" options={categoryOptions} onValueChange={(v) => categorise([...selected], v)} label={labels.categorise} align="end" triggerClassName={cn(SECONDARY, "h-8 bg-surface-1 hover:bg-surface-3")}>
            <Icon.tag className="size-3.5" />
            {labels.categorise}
          </PickMenu>
          <button type="button" onClick={() => exportRows(picked)} className={cn(SECONDARY, "bg-surface-1 hover:bg-surface-3")}>
            <Icon.download className="size-3.5" />
            {labels.exportSelected(selected.size)}
          </button>
          <button type="button" onClick={() => setSelected(new Set())} aria-label={labels.clear} className={cn(GHOST, "size-8 px-0")}>
            <Icon.close className="size-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 basis-44">
            <span className="sr-only">{labels.search}</span>
            <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.search} className={cn(FIELD, "h-8 pl-8")} />
          </label>
          <Segmented label={labels.direction} value={direction} onValueChange={setDirection} options={[{ value: "all", label: labels.all }, { value: "in", label: labels.in }, { value: "out", label: labels.out }]} />
          <PickMenu
            value={category}
            options={[{ value: ALL, label: labels.allCategories }, ...categoryOptions]}
            onValueChange={setCategory}
            label={`${labels.category} : ${category === ALL ? labels.allCategories : (categoryOf(category)?.label ?? labels.uncategorised)}`}
            align="end"
            triggerClassName={cn(SECONDARY, "max-w-48")}
          >
            <Icon.tag className="size-3.5" />
            <span className="truncate">{category === ALL ? labels.category : (categoryOf(category)?.label ?? labels.uncategorised)}</span>
            <Icon.chevronDown className="size-3 opacity-60" />
          </PickMenu>
          <button type="button" onClick={() => exportRows(shown)} disabled={shown.length === 0} className={SECONDARY}>
            <Icon.download className="size-3.5" />
            {labels.export}
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl bg-surface-1">
        <table className="w-full table-fixed border-collapse text-[13px]">
          <caption className="sr-only">{labels.table}</caption>
          <thead>
            <tr className="h-10 text-left text-[12px] text-muted-foreground">
              <th scope="col" className="w-10 pl-3.5 font-normal">
                <input ref={allRef} type="checkbox" aria-label={labels.selectAll} checked={shown.length > 0 && shownPicked === shown.length} onChange={(e) => setSelected(e.target.checked ? new Set([...selected, ...shown.map((r) => r.id)]) : new Set([...selected].filter((id) => !shown.some((r) => r.id === id))))} className="size-3.5 cursor-pointer accent-[var(--primary)]" />
              </th>
              <th scope="col" aria-sort={ariaSort("date")} className="hidden w-28 font-normal @xl:table-cell">
                <button type="button" onClick={() => sortBy("date")} className={cn(FOCUS, "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-1.5 -ml-1.5 hover:text-foreground")}>
                  {labels.date}
                  {sortIcon("date")}
                </button>
              </th>
              <th scope="col" className="px-1.5 font-normal">
                {labels.description}
              </th>
              <th scope="col" className="hidden w-44 px-1.5 font-normal @2xl:table-cell">
                {labels.category}
              </th>
              <th scope="col" aria-sort={ariaSort("amount")} className="w-32 pr-3.5 text-right font-normal @xl:w-36">
                <button type="button" onClick={() => sortBy("amount")} className={cn(FOCUS, "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-1.5 -mr-1.5 hover:text-foreground")}>
                  {labels.amount}
                  {sortIcon("amount")}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  {labels.empty}
                </td>
              </tr>
            )}
            {shown.map((r) => {
              const on = selected.has(r.id);
              return (
                <tr key={r.id} data-selected={on ? "" : undefined} className="h-14 transition-colors duration-100 hover:bg-surface-2/60 data-selected:bg-[color-mix(in_oklab,var(--primary)_7%,transparent)] motion-reduce:transition-none">
                  <td className="pl-3.5 align-middle">
                    <input type="checkbox" aria-label={labels.select(r.description)} checked={on} onChange={() => toggle(r.id)} className="size-3.5 cursor-pointer accent-[var(--primary)]" />
                  </td>
                  <td className="hidden text-muted-foreground tabular-nums @xl:table-cell">{formatDay(r.date, locale)}</td>
                  <td className="min-w-0 px-1.5 py-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">{r.description}</span>
                      {r.receipt && (
                        <span title={labels.receipt} className="shrink-0 text-muted-foreground">
                          <Icon.paperclip className="size-3.5" />
                          <span className="sr-only">{labels.receipt}</span>
                        </span>
                      )}
                      {r.status === "pending" && (
                        <span className={cn(PILL, "h-[18px] shrink-0 px-1.5 text-[10.5px]")} style={tone("var(--brand-2)")}>
                          {labels.pending}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
                      <span className="shrink-0 tabular-nums @xl:hidden">{formatDay(r.date, locale).replace(/\s?\d{4}$/, "")}</span>
                      {r.counterparty && (
                        <>
                          <span className="@xl:hidden" aria-hidden="true">
                            ·
                          </span>
                          <span className="truncate">{r.counterparty}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-1 @2xl:hidden">{pill(r)}</div>
                  </td>
                  <td className="hidden px-1.5 @2xl:table-cell">{pill(r)}</td>
                  <td className="pr-3.5 text-right font-medium">
                    <Amount value={r.amount} currency={currency} locale={locale} animate={false} sign="always" tone={r.amount > 0 ? "signed" : "none"} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <LiveRegion message={message} />
    </div>
  );
}
