/*
 * An invoice edited where it is read: the document is the form. Sender, client, number and
 * dates are typed in place; lines take a description, a quantity, a unit price and a tax rate,
 * reorder by their handle (mouse, touch or keyboard) and leave with their button. Totals
 * follow every keystroke: subtotal, discount, tax per rate, total, the amount due rolling to
 * its new figure. Above the sheet: the currency (prices move to its minor unit), the tax mode
 * (per line, one rate, none) and the discount. Money is integers of minor units throughout.
 */
"use client";

import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  changeInvoiceCurrency,
  formatDay,
  formatMoney,
  formatQuantity,
  formatRate,
  invoiceTotals,
  lineRate,
  lineTotal,
  makeId,
  parseQuantity,
  type Invoice,
  type InvoiceLine,
  type WorkLocale,
} from "@/components/dahomey/work/work-core";
import { Amount } from "@/components/dahomey/work/amount";
import { CurrencyInput } from "@/components/dahomey/work/currency-input";
import { GHOST, ICON_BUTTON, Icon, INLINE_FIELD, LABEL, LiveRegion, PickMenu, SECONDARY, Segmented, useControllableState } from "@/components/dahomey/work/work-ui";

export type InvoiceEditorLabels = {
  document: string;
  title: string;
  number: string;
  issued: string;
  due: string;
  from: string;
  fromName: string;
  fromDetails: string;
  billTo: string;
  toName: string;
  toDetails: string;
  description: string;
  descriptionPlaceholder: string;
  quantity: string;
  unitPrice: string;
  vat: string;
  amount: string;
  addLine: string;
  removeLine: (n: number) => string;
  moveLine: (n: number) => string;
  lineRate: (n: number) => string;
  line: (n: number) => string;
  subtotal: string;
  discount: string;
  discountValue: string;
  net: string;
  vatLine: (rate: string) => string;
  total: string;
  amountDue: string;
  dueOn: (date: string) => string;
  notes: string;
  notesPlaceholder: string;
  terms: string;
  termsPlaceholder: string;
  payment: string;
  paymentPlaceholder: string;
  settings: string;
  currency: string;
  taxMode: string;
  modes: Record<Invoice["vatMode"], string>;
  globalRate: string;
  addDiscount: string;
  removeDiscount: string;
  discountKind: string;
  percent: string;
  fixed: string;
  instructions: string;
  announce: { added: string; removed: (n: number) => string; moved: (from: number, to: number) => string; currency: (c: string) => string };
};

const LABELS: Record<WorkLocale, InvoiceEditorLabels> = {
  fr: {
    document: "Facture",
    title: "Facture",
    number: "Numéro de facture",
    issued: "Émise le",
    due: "Échéance",
    from: "De",
    fromName: "Nom de l'émetteur",
    fromDetails: "Adresse et identifiants de l'émetteur",
    billTo: "Facturé à",
    toName: "Nom du client",
    toDetails: "Adresse du client",
    description: "Description",
    descriptionPlaceholder: "Prestation ou produit",
    quantity: "Qté",
    unitPrice: "Prix unitaire HT",
    vat: "TVA",
    amount: "Montant HT",
    addLine: "Ajouter une ligne",
    removeLine: (n) => `Supprimer la ligne ${n}`,
    moveLine: (n) => `Déplacer la ligne ${n}`,
    lineRate: (n) => `TVA de la ligne ${n}`,
    line: (n) => `Ligne ${n}`,
    subtotal: "Sous-total HT",
    discount: "Remise",
    discountValue: "Valeur de la remise",
    net: "Total HT",
    vatLine: (r) => `TVA ${r}`,
    total: "Total TTC",
    amountDue: "Montant dû",
    dueOn: (d) => `à régler avant le ${d}`,
    notes: "Notes",
    notesPlaceholder: "Un mot pour le client",
    terms: "Conditions",
    termsPlaceholder: "Délai, pénalités de retard, escompte",
    payment: "Paiement",
    paymentPlaceholder: "IBAN, Mobile Money, lien de paiement",
    settings: "Réglages de la facture",
    currency: "Devise",
    taxMode: "TVA",
    modes: { line: "Par ligne", global: "Taux unique", none: "Sans TVA" },
    globalRate: "Taux de TVA",
    addDiscount: "Ajouter une remise",
    removeDiscount: "Retirer la remise",
    discountKind: "Type de remise",
    percent: "%",
    fixed: "Montant",
    instructions: "Pour déplacer une ligne, place-toi sur sa poignée, appuie sur Espace, utilise les flèches haut et bas, puis Espace pour la poser.",
    announce: { added: "Ligne ajoutée.", removed: (n) => `Ligne ${n} supprimée.`, moved: (f, t) => `Ligne ${f} déplacée en position ${t}.`, currency: (c) => `Devise : ${c}. Les prix sont convertis à son unité.` },
  },
  en: {
    document: "Invoice",
    title: "Invoice",
    number: "Invoice number",
    issued: "Issued",
    due: "Due",
    from: "From",
    fromName: "Sender name",
    fromDetails: "Sender address and identifiers",
    billTo: "Bill to",
    toName: "Client name",
    toDetails: "Client address",
    description: "Description",
    descriptionPlaceholder: "Service or product",
    quantity: "Qty",
    unitPrice: "Unit price",
    vat: "Tax",
    amount: "Amount",
    addLine: "Add a line",
    removeLine: (n) => `Remove line ${n}`,
    moveLine: (n) => `Move line ${n}`,
    lineRate: (n) => `Tax rate of line ${n}`,
    line: (n) => `Line ${n}`,
    subtotal: "Subtotal",
    discount: "Discount",
    discountValue: "Discount value",
    net: "Net",
    vatLine: (r) => `Tax ${r}`,
    total: "Total",
    amountDue: "Amount due",
    dueOn: (d) => `due by ${d}`,
    notes: "Notes",
    notesPlaceholder: "A word for the client",
    terms: "Terms",
    termsPlaceholder: "Payment window, late fees",
    payment: "Payment",
    paymentPlaceholder: "Bank details, mobile money, payment link",
    settings: "Invoice settings",
    currency: "Currency",
    taxMode: "Tax",
    modes: { line: "Per line", global: "One rate", none: "No tax" },
    globalRate: "Tax rate",
    addDiscount: "Add a discount",
    removeDiscount: "Remove the discount",
    discountKind: "Discount type",
    percent: "%",
    fixed: "Amount",
    instructions: "To move a line, focus its handle, press Space, use the up and down arrows, then Space to drop it.",
    announce: { added: "Line added.", removed: (n) => `Line ${n} removed.`, moved: (f, t) => `Line ${f} moved to position ${t}.`, currency: (c) => `Currency: ${c}. Prices are converted to its unit.` },
  },
};

export type InvoiceEditorProps = {
  value?: Invoice;
  defaultValue?: Invoice;
  onValueChange?: (invoice: Invoice) => void;
  /** Currencies offered in the toolbar. */
  currencies?: string[];
  /** Tax rates offered, in percent. */
  vatRates?: number[];
  /** Your logo, drawn above the sender. */
  logo?: React.ReactNode;
  /** Buttons at the right of the toolbar (download as PDF, send). */
  actions?: React.ReactNode;
  /** Hide the toolbar (settings come from the value). */
  toolbar?: boolean;
  locale?: WorkLocale;
  labels?: Partial<InvoiceEditorLabels>;
  className?: string;
};

export function emptyInvoice(overrides: Partial<Invoice> = {}): Invoice {
  const today = new Date().toISOString().slice(0, 10);
  return {
    number: "F-0001",
    issueDate: today,
    dueDate: today,
    currency: "EUR",
    from: { name: "", details: "" },
    to: { name: "", details: "" },
    lines: [{ id: makeId("line"), description: "", quantity: 1, unitPrice: 0, vatRate: 20 }],
    vatMode: "line",
    globalVatRate: 20,
    discount: null,
    notes: "",
    terms: "",
    payment: "",
    ...overrides,
  };
}

export function InvoiceEditor({
  value,
  defaultValue,
  onValueChange,
  currencies = ["EUR", "XOF", "USD"],
  vatRates = [20, 10, 5.5, 0],
  logo,
  actions,
  toolbar = true,
  locale = "fr",
  labels: labelsProp,
  className,
}: InvoiceEditorProps) {
  const labels = { ...LABELS[locale], ...labelsProp, announce: { ...LABELS[locale].announce, ...labelsProp?.announce } };
  const [invoice, setInvoice] = useControllableState(value, () => defaultValue ?? emptyInvoice(), onValueChange);
  const [message, setMessage] = React.useState("");
  const totals = invoiceTotals(invoice);
  const patch = (p: Partial<Invoice>) => setInvoice((prev) => ({ ...prev, ...p }));
  const patchLine = (id: string, p: Partial<InvoiceLine>) => setInvoice((prev) => ({ ...prev, lines: prev.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) }));
  const money = (minor: number) => formatMoney(minor, invoice.currency, { locale });
  const rateOptions = vatRates.map((r) => ({ value: String(r), label: formatRate(r, locale) }));
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const lineNumber = (id: string | number) => invoice.lines.findIndex((l) => l.id === String(id)) + 1;

  const addLine = () => {
    const last = invoice.lines[invoice.lines.length - 1];
    patch({ lines: [...invoice.lines, { id: makeId("line"), description: "", quantity: 1, unitPrice: 0, vatRate: last?.vatRate ?? vatRates[0] ?? 0 }] });
    setMessage(labels.announce.added);
    requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>(`[data-invoice-line="${invoice.lines.length}"] textarea`)?.focus());
  };
  const removeLine = (id: string) => {
    const n = lineNumber(id);
    patch({ lines: invoice.lines.filter((l) => l.id !== id) });
    setMessage(labels.announce.removed(n));
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = lineNumber(active.id) - 1;
    const to = lineNumber(over.id) - 1;
    patch({ lines: arrayMove(invoice.lines, from, to) });
  };

  const header = "hidden @2xl:grid";
  const grid = "@2xl:grid-cols-[24px_minmax(0,1fr)_56px_112px_72px_96px_28px]";

  return (
    <div className={cn("@container grid min-w-0 gap-3", className)}>
      {toolbar && (
        <div role="toolbar" aria-label={labels.settings} className="flex flex-wrap items-center gap-2">
          <PickMenu
            value={invoice.currency}
            options={currencies.map((c) => ({ value: c, label: c, hint: formatMoney(0, c, { locale }).replace(/[\d\s.,\u00a0\u202f]/g, "") }))}
            onValueChange={(c) => {
              setInvoice((prev) => changeInvoiceCurrency(prev, c));
              setMessage(labels.announce.currency(c));
            }}
            label={`${labels.currency} : ${invoice.currency}`}
            triggerClassName={SECONDARY}
          >
            <span className="font-mono text-[12px]">{invoice.currency}</span>
            <Icon.chevronDown className="size-3 opacity-60" />
          </PickMenu>
          <Segmented label={labels.taxMode} value={invoice.vatMode} onValueChange={(m) => patch({ vatMode: m })} options={(["line", "global", "none"] as const).map((m) => ({ value: m, label: labels.modes[m] }))} />
          {invoice.vatMode === "global" && (
            <PickMenu value={String(invoice.globalVatRate ?? vatRates[0])} options={rateOptions} onValueChange={(r) => patch({ globalVatRate: Number(r) })} label={`${labels.globalRate} : ${formatRate(invoice.globalVatRate ?? 0, locale)}`} triggerClassName={SECONDARY}>
              {formatRate(invoice.globalVatRate ?? 0, locale)}
              <Icon.chevronDown className="size-3 opacity-60" />
            </PickMenu>
          )}
          <button type="button" onClick={() => patch({ discount: invoice.discount ? null : { kind: "percent", value: 10 } })} className={cn(invoice.discount ? GHOST : SECONDARY)}>
            {invoice.discount ? <Icon.close className="size-3.5" /> : <Icon.plus className="size-3.5" />}
            {invoice.discount ? labels.removeDiscount : labels.addDiscount}
          </button>
          <span className="flex-1" />
          {actions}
        </div>
      )}

      <article aria-label={`${labels.document} ${invoice.number}`} className="rounded-xl bg-surface-1 px-4 py-6 text-[13px] shadow-[0_1px_0_rgb(0_0_0/0.04)] @lg:px-7 @2xl:py-10 @4xl:px-12">
        {/* Head: sender on the left, the document's identity on the right. */}
        <div className="grid gap-8 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div className="grid content-start gap-1">
            {logo && <div className="mb-3">{logo}</div>}
            <span className={cn(LABEL, "px-1.5")}>{labels.from}</span>
            <input aria-label={labels.fromName} value={invoice.from.name} maxLength={120} onChange={(e) => patch({ from: { ...invoice.from, name: e.target.value } })} className={cn(INLINE_FIELD, "text-[15px] font-semibold")} placeholder={labels.fromName} />
            <textarea aria-label={labels.fromDetails} value={invoice.from.details} maxLength={600} rows={3} onChange={(e) => patch({ from: { ...invoice.from, details: e.target.value } })} className={cn(INLINE_FIELD, "field-sizing-content min-h-16 resize-none leading-relaxed text-muted-foreground")} placeholder={labels.fromDetails} />
          </div>
          <div className="grid content-start gap-3 @2xl:text-right">
            <h2 className="px-1.5 text-[28px] leading-none font-semibold tracking-[-0.03em]">{labels.title}</h2>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-0.5">
              <dt className="px-1.5 text-muted-foreground @2xl:text-left">N°</dt>
              <dd>
                <input aria-label={labels.number} value={invoice.number} maxLength={40} onChange={(e) => patch({ number: e.target.value })} className={cn(INLINE_FIELD, "font-mono @2xl:text-right")} />
              </dd>
              <dt className="px-1.5 text-muted-foreground @2xl:text-left">{labels.issued}</dt>
              <dd>
                <input type="date" aria-label={labels.issued} value={invoice.issueDate} onChange={(e) => e.target.value && patch({ issueDate: e.target.value })} className={cn(INLINE_FIELD, "tabular-nums [color-scheme:light_dark] @2xl:text-right")} />
              </dd>
              <dt className="px-1.5 text-muted-foreground @2xl:text-left">{labels.due}</dt>
              <dd>
                <input type="date" aria-label={labels.due} value={invoice.dueDate} min={invoice.issueDate} onChange={(e) => e.target.value && patch({ dueDate: e.target.value })} className={cn(INLINE_FIELD, "tabular-nums [color-scheme:light_dark] @2xl:text-right")} />
              </dd>
            </dl>
          </div>
        </div>

        {/* Client and amount due. */}
        <div className="mt-8 grid gap-6 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div className="grid content-start gap-1">
            <span className={cn(LABEL, "px-1.5")}>{labels.billTo}</span>
            <input aria-label={labels.toName} value={invoice.to.name} maxLength={120} onChange={(e) => patch({ to: { ...invoice.to, name: e.target.value } })} className={cn(INLINE_FIELD, "font-semibold")} placeholder={labels.toName} />
            <textarea aria-label={labels.toDetails} value={invoice.to.details} maxLength={600} rows={2} onChange={(e) => patch({ to: { ...invoice.to, details: e.target.value } })} className={cn(INLINE_FIELD, "field-sizing-content min-h-12 resize-none leading-relaxed text-muted-foreground")} placeholder={labels.toDetails} />
          </div>
          <div className="grid content-start gap-1 rounded-lg bg-surface-2 px-4 py-3.5 @2xl:text-right">
            <span className={LABEL}>{labels.amountDue}</span>
            <Amount value={totals.total} currency={invoice.currency} locale={locale} className="text-[26px] leading-tight font-semibold tracking-[-0.02em]" />
            <span className="text-[12px] text-muted-foreground">{labels.dueOn(formatDay(invoice.dueDate, locale, "long"))}</span>
          </div>
        </div>

        {/* Lines. */}
        <div className="mt-10">
          <div className={cn(header, grid, "items-end gap-2 pb-2 text-[11.5px] font-medium text-muted-foreground")} aria-hidden="true">
            <span />
            <span className="px-1.5">{labels.description}</span>
            <span className="px-1.5 text-right">{labels.quantity}</span>
            <span className="px-1.5 text-right">{labels.unitPrice}</span>
            <span className="px-1.5 text-right">{invoice.vatMode === "line" ? labels.vat : ""}</span>
            <span className="text-right">{labels.amount}</span>
            <span />
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd}
            accessibility={{
              screenReaderInstructions: { draggable: labels.instructions },
              announcements: {
                onDragStart: ({ active }) => labels.line(lineNumber(active.id)),
                onDragOver: ({ active, over }) => (over ? labels.announce.moved(lineNumber(active.id), lineNumber(over.id)) : undefined),
                onDragEnd: ({ active, over }) => (over ? labels.announce.moved(lineNumber(active.id), lineNumber(over.id)) : undefined),
                onDragCancel: ({ active }) => labels.line(lineNumber(active.id)),
              },
            }}
          >
            <SortableContext items={invoice.lines.map((l) => l.id)} strategy={verticalListSortingStrategy}>
              <ol className="grid">
                {invoice.lines.map((line, i) => (
                  <LineRow
                    key={line.id}
                    line={line}
                    n={i + 1}
                    grid={grid}
                    labels={labels}
                    locale={locale}
                    currency={invoice.currency}
                    rate={invoice.vatMode === "line" ? (
                      <PickMenu value={String(line.vatRate)} options={rateOptions} onValueChange={(r) => patchLine(line.id, { vatRate: Number(r) })} label={`${labels.lineRate(i + 1)} : ${formatRate(line.vatRate, locale)}`} align="end" triggerClassName="inline-flex h-7 items-center justify-end gap-1 rounded-[6px] px-1.5 text-[12.5px] tabular-nums hover:bg-surface-2">
                        {formatRate(line.vatRate, locale)}
                        <Icon.chevronDown className="size-3 opacity-50" />
                      </PickMenu>
                    ) : invoice.vatMode === "global" ? (
                      <span className="px-1.5 text-[12.5px] text-muted-foreground tabular-nums">{formatRate(lineRate(invoice, line), locale)}</span>
                    ) : null}
                    total={money(lineTotal(line))}
                    canRemove={invoice.lines.length > 1}
                    onChange={(p) => patchLine(line.id, p)}
                    onRemove={() => removeLine(line.id)}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
          <button type="button" onClick={addLine} className={cn(GHOST, "mt-2 gap-2")}>
            <Icon.plus className="size-3.5" />
            {labels.addLine}
          </button>
        </div>

        {/* Totals. */}
        <div className="mt-6 flex justify-end">
          <dl className="grid w-full max-w-[340px] grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2 tabular-nums">
            <dt className="text-muted-foreground">{labels.subtotal}</dt>
            <dd className="text-right">{money(totals.subtotal)}</dd>
            {invoice.discount && (
              <>
                <dt className="flex items-center gap-2 text-muted-foreground">
                  {labels.discount}
                  <Segmented
                    label={labels.discountKind}
                    value={invoice.discount.kind}
                    onValueChange={(k) => patch({ discount: { kind: k, value: k === "percent" ? 10 : Math.round(totals.subtotal / 10) } })}
                    options={[
                      { value: "percent", label: labels.percent },
                      { value: "amount", label: labels.fixed },
                    ]}
                    className="h-7 [&>button]:h-6 [&>button]:px-2 [&>button]:text-[11px]"
                  />
                </dt>
                <dd className="flex items-center justify-end gap-2">
                  {invoice.discount.kind === "percent" ? (
                    <PercentField value={invoice.discount.value} label={labels.discountValue} locale={locale} onChange={(v) => patch({ discount: { kind: "percent", value: v } })} />
                  ) : (
                    <CurrencyInput aria-label={labels.discountValue} variant="inline" hideCurrency currency={invoice.currency} locale={locale} min={0} value={invoice.discount.value} onValueChange={(v) => patch({ discount: { kind: "amount", value: Math.max(0, v ?? 0) } })} className="w-28" />
                  )}
                  <span className="min-w-20 text-right">−{money(totals.discount).replace(/^[−-]/, "")}</span>
                </dd>
                <dt className="text-muted-foreground">{labels.net}</dt>
                <dd className="text-right">{money(totals.net)}</dd>
              </>
            )}
            {totals.vat.map((v) => (
              <React.Fragment key={v.rate}>
                <dt className="text-muted-foreground">{labels.vatLine(formatRate(v.rate, locale))}</dt>
                <dd className="text-right">{money(v.amount)}</dd>
              </React.Fragment>
            ))}
            <div className="col-span-2 mt-1 grid grid-cols-subgrid border-t border-border pt-3">
              <dt className="text-[14px] font-semibold">{labels.total}</dt>
              <dd className="text-right text-[14px] font-semibold">
                <Amount value={totals.total} currency={invoice.currency} locale={locale} />
              </dd>
            </div>
          </dl>
        </div>

        {/* Notes, terms, payment. */}
        <div className="mt-10 grid gap-5 @2xl:grid-cols-3">
          {(
            [
              ["notes", labels.notes, labels.notesPlaceholder],
              ["terms", labels.terms, labels.termsPlaceholder],
              ["payment", labels.payment, labels.paymentPlaceholder],
            ] as const
          ).map(([key, label, placeholder]) => (
            <label key={key} className="grid content-start gap-1">
              <span className={cn(LABEL, "px-1.5")}>{label}</span>
              <textarea value={invoice[key] ?? ""} maxLength={1200} rows={3} placeholder={placeholder} onChange={(e) => patch({ [key]: e.target.value })} className={cn(INLINE_FIELD, "field-sizing-content min-h-16 resize-none leading-relaxed text-muted-foreground")} />
            </label>
          ))}
        </div>
      </article>
      <LiveRegion message={message} />
    </div>
  );
}

function LineRow({
  line,
  n,
  grid,
  labels,
  locale,
  currency,
  rate,
  total,
  canRemove,
  onChange,
  onRemove,
}: {
  line: InvoiceLine;
  n: number;
  grid: string;
  labels: InvoiceEditorLabels;
  locale: WorkLocale;
  currency: string;
  rate: React.ReactNode;
  total: string;
  canRemove: boolean;
  onChange: (p: Partial<InvoiceLine>) => void;
  onRemove: () => void;
}) {
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, transform, transition, isDragging } = useSortable({ id: line.id });
  return (
    <li
      ref={setNodeRef}
      data-invoice-line={n}
      aria-label={labels.line(n)}
      style={{ transform: CSS.Translate.toString(transform ? { ...transform, x: 0 } : null), transition }}
      className={cn(
        "group/line relative grid grid-cols-[28px_minmax(0,1fr)_32px] items-start gap-x-2 gap-y-1 rounded-lg py-1.5 @2xl:items-center",
        grid,
        isDragging ? "z-10 bg-surface-2 shadow-[0_12px_28px_-14px_rgb(0_0_0/0.5)]" : "border-b border-border/60 last:border-b-0",
      )}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-roledescription={undefined}
        aria-label={labels.moveLine(n)}
        className={cn(ICON_BUTTON, "row-span-2 size-6 cursor-grab touch-none text-muted-foreground/70 active:cursor-grabbing @2xl:row-span-1")}
      >
        <Icon.grip className="size-3.5" />
      </button>
      <textarea
        aria-label={`${labels.description}, ${labels.line(n).toLowerCase()}`}
        value={line.description}
        maxLength={500}
        rows={1}
        placeholder={labels.descriptionPlaceholder}
        onChange={(e) => onChange({ description: e.target.value })}
        className={cn(INLINE_FIELD, "field-sizing-content min-h-8 resize-none leading-snug")}
      />
      <button type="button" onClick={onRemove} disabled={!canRemove} aria-label={labels.removeLine(n)} className={cn(ICON_BUTTON, "col-start-3 row-start-1 size-7 justify-self-end opacity-60 group-hover/line:opacity-100 focus-visible:opacity-100 @2xl:col-start-7")}>
        <Icon.trash className="size-3.5" />
      </button>
      <div className="col-span-2 col-start-2 grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-2 @2xl:contents">
        <QuantityField value={line.quantity} label={`${labels.quantity}, ${labels.line(n).toLowerCase()}`} locale={locale} onChange={(q) => onChange({ quantity: q })} />
        <CurrencyInput
          aria-label={`${labels.unitPrice}, ${labels.line(n).toLowerCase()}`}
          variant="inline"
          hideCurrency
          currency={currency}
          locale={locale}
          min={0}
          value={line.unitPrice}
          onValueChange={(v) => onChange({ unitPrice: Math.max(0, v ?? 0) })}
        />
        <span className="flex justify-end @2xl:contents">{rate ?? <span />}</span>
        <span className="col-span-3 text-right font-medium tabular-nums @2xl:col-span-1">{total}</span>
      </div>
    </li>
  );
}

function QuantityField({ value, label, locale, onChange }: { value: number; label: string; locale: WorkLocale; onChange: (q: number) => void }) {
  const [draft, setDraft] = React.useState<string | null>(null);
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={draft ?? formatQuantity(value, locale)}
      onFocus={(e) => {
        setDraft(formatQuantity(value, locale));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        const q = parseQuantity(e.target.value);
        if (q !== null) onChange(Math.min(q, 1_000_000));
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = Math.max(0, Math.round(value) + (e.key === "ArrowUp" ? 1 : -1));
          onChange(next);
          setDraft(formatQuantity(next, locale));
        }
      }}
      className={cn(INLINE_FIELD, "text-right tabular-nums")}
    />
  );
}

function PercentField({ value, label, locale, onChange }: { value: number; label: string; locale: WorkLocale; onChange: (v: number) => void }) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const shown = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 }).format(value);
  return (
    <span className="inline-flex items-center gap-0.5">
      <input
        aria-label={label}
        inputMode="decimal"
        value={draft ?? shown}
        onFocus={(e) => {
          setDraft(shown);
          e.currentTarget.select();
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          const q = parseQuantity(e.target.value);
          if (q !== null) onChange(Math.min(100, Math.round(q * 100) / 100));
        }}
        onBlur={() => setDraft(null)}
        className={cn(INLINE_FIELD, "w-14 text-right tabular-nums")}
      />
      <span className="text-muted-foreground">%</span>
    </span>
  );
}
