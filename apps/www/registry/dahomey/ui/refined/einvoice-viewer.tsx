"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  einvoiceChecks,
  invoiceTotals,
  lineNet,
  maskIban,
  moneyExact,
  shortDate,
  toCiiXml,
  vatBreakdown,
  type EInvoice,
  type EInvoiceParty,
  type Locale,
} from "@/components/dahomey/refined/refined-screens-core";
import { CornerTicks, FOCUS, Rosette } from "@/components/dahomey/refined/refined-ui";

export type { EInvoice } from "@/components/dahomey/refined/refined-screens-core";

const TEXT = {
  fr: {
    tabs: { doc: "Facture", data: "Données", checks: "Contrôles" },
    views: "Vues de la facture",
    invoice: "Facture",
    issued: "Émise le",
    due: "Échéance",
    seller: "Vendeur",
    buyer: "Acheteur",
    siren: "SIREN",
    vat: "TVA",
    item: "Désignation",
    qty: "Qté",
    unit: "PU HT",
    rate: "TVA",
    amount: "Montant HT",
    breakdown: "Ventilation de la TVA",
    base: "Base",
    tax: "Taxe",
    net: "Total HT",
    totalVat: "Total TVA",
    gross: "Total TTC",
    pay: "Payer par virement",
    profile: "Profil",
    copy: "Copier",
    copied: "Copié",
    xmlNote: "Extrait lisible des données structurées (CII). Le fichier officiel vient de ton logiciel de facturation.",
    passed: (n: number, total: number) => `${n} contrôle${n > 1 ? "s" : ""} sur ${total} passé${n > 1 ? "s" : ""}`,
    ok: "Conforme",
    ko: "À corriger",
  },
  en: {
    tabs: { doc: "Invoice", data: "Data", checks: "Checks" },
    views: "Invoice views",
    invoice: "Invoice",
    issued: "Issued",
    due: "Due",
    seller: "Seller",
    buyer: "Buyer",
    siren: "SIREN",
    vat: "VAT",
    item: "Item",
    qty: "Qty",
    unit: "Unit price",
    rate: "VAT",
    amount: "Net amount",
    breakdown: "VAT breakdown",
    base: "Base",
    tax: "Tax",
    net: "Net total",
    totalVat: "Total VAT",
    gross: "Gross total",
    pay: "Pay by transfer",
    profile: "Profile",
    copy: "Copy",
    copied: "Copied",
    xmlNote: "A readable extract of the structured data (CII). The official file comes from your invoicing software.",
    passed: (n: number, total: number) => `${n} of ${total} checks passed`,
    ok: "Compliant",
    ko: "To fix",
  },
};

type Tab = "doc" | "data" | "checks";

/**
 * A reader for an electronic invoice (Factur-X, EN 16931): the invoice as a person reads it
 * (parties with their SIREN and VAT numbers, lines, VAT broken down by rate, totals, payment), its
 * structured data as the XML extract a file carries, and the checks a buyer runs before booking it
 * (totals, dates, SIREN, VAT keys, IBAN), each with the rosette when it passes. Totals are worked
 * out rate by rate in integer minor units.
 */
export function EInvoiceViewer({ invoice, locale = "fr", className }: { invoice: EInvoice; locale?: Locale; className?: string }) {
  const t = TEXT[locale];
  const ids = React.useId();
  const [tab, setTab] = React.useState<Tab>("doc");
  const [copied, setCopied] = React.useState(false);
  const tabsRef = React.useRef<(HTMLButtonElement | null)[]>([]);
  const cur = invoice.currency ?? "EUR";
  const m = (n: number) => moneyExact(n, cur, locale);
  const pct = (r: number) => `${new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 2 }).format(r)}${locale === "fr" ? "\u00a0%" : "%"}`;
  const totals = invoiceTotals(invoice.lines);
  const checks = einvoiceChecks(invoice, locale);
  const passed = checks.filter((c) => c.ok).length;
  const allOk = passed === checks.length;
  const order: Tab[] = ["doc", "data", "checks"];
  const xmlText = React.useMemo(() => toCiiXml(invoice), [invoice]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = order.indexOf(tab);
    const next = e.key === "ArrowRight" ? (i + 1) % 3 : e.key === "ArrowLeft" ? (i + 2) % 3 : e.key === "Home" ? 0 : e.key === "End" ? 2 : null;
    if (next === null) return;
    e.preventDefault();
    setTab(order[next]);
    tabsRef.current[next]?.focus();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(xmlText);
    } catch {
      /* blocked: the text stays selectable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("@container relative overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] text-foreground", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-4 py-3 @[40rem]:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{t.invoice}</p>
          <p className="truncate font-mono text-[14px] font-medium">{invoice.number}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[10.5px] tracking-[0.04em] text-muted-foreground @[34rem]:inline">
            {t.profile} EN 16931
          </span>
          <span className={cn("flex items-center gap-1.5 text-[12.5px] font-medium", allOk ? "text-foreground" : "text-destructive")}>
            {allOk ? (
              <Rosette size={15} />
            ) : (
              <span aria-hidden="true" className="grid size-[15px] place-items-center rounded-full bg-destructive text-[10px] font-bold text-background">
                !
              </span>
            )}
            {allOk ? t.ok : t.ko}
          </span>
        </div>
      </div>

      <div role="tablist" aria-label={t.views} className="flex gap-1 px-3 pt-2 @[40rem]:px-5">
        {order.map((k, i) => (
          <button
            key={k}
            ref={(el) => {
              tabsRef.current[i] = el;
            }}
            id={`${ids}-t-${k}`}
            type="button"
            role="tab"
            aria-selected={tab === k}
            aria-controls={`${ids}-p-${k}`}
            tabIndex={tab === k ? 0 : -1}
            onClick={() => setTab(k)}
            onKeyDown={onKey}
            className={cn(
              "relative flex h-9 items-center gap-2 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground aria-selected:text-foreground",
              "after:absolute after:inset-x-2 after:-bottom-px after:h-[1.5px] after:bg-primary after:opacity-0 aria-selected:after:opacity-100",
              FOCUS,
            )}
          >
            {t.tabs[k]}
            {k === "checks" ? <span className="font-mono text-[10.5px] tabular-nums">{`${passed}/${checks.length}`}</span> : null}
          </button>
        ))}
      </div>

      <div id={`${ids}-p-doc`} role="tabpanel" aria-labelledby={`${ids}-t-doc`} hidden={tab !== "doc"} className="grid gap-6 p-4 @[40rem]:p-6">
        <div className="grid gap-4 @[34rem]:grid-cols-2">
          <Party title={t.seller} p={invoice.seller} t={t} />
          <Party title={t.buyer} p={invoice.buyer} t={t} />
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-[12px]">
          <div className="flex gap-2">
            <dt className="text-muted-foreground">{t.issued}</dt>
            <dd className="tabular-nums">{shortDate(invoice.issuedAt, locale)}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-muted-foreground">{t.due}</dt>
            <dd className="tabular-nums">{shortDate(invoice.dueAt, locale)}</dd>
          </div>
        </dl>
        <ul className="grid border-y border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] @[34rem]:hidden">
          {invoice.lines.map((l, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 border-b border-[color-mix(in_srgb,var(--foreground)_6%,transparent)] py-2.5 text-[13px] last:border-b-0">
              <span>{l.label}</span>
              <span className="text-right tabular-nums">{m(lineNet(l))}</span>
              <span className="col-span-2 font-mono text-[11px] text-muted-foreground tabular-nums">
                {l.quantity} × {m(l.unit)} · {t.rate} {pct(l.vat)}
              </span>
            </li>
          ))}
        </ul>
        <div className="hidden @[34rem]:block">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] text-left font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
                <th scope="col" className="py-2 pr-3 font-normal">{t.item}</th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">{t.qty}</th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">{t.unit}</th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">{t.rate}</th>
                <th scope="col" className="py-2 text-right font-normal">{t.amount}</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((l, i) => (
                <tr key={i} className="border-b border-[color-mix(in_srgb,var(--foreground)_6%,transparent)]">
                  <td className="py-2.5 pr-3">
                    {l.label}
                    {l.code ? <span className="ml-2 font-mono text-[10.5px] text-muted-foreground">{l.code}</span> : null}
                  </td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{l.quantity}</td>
                  <td className="py-2.5 pr-3 text-right tabular-nums">{m(l.unit)}</td>
                  <td className="py-2.5 pr-3 text-right font-mono text-[12px] tabular-nums">{pct(l.vat)}</td>
                  <td className="py-2.5 text-right tabular-nums">{m(lineNet(l))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-6 @[40rem]:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]">
          <div className="grid content-start gap-2">
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.breakdown}</p>
            <table className="w-full max-w-sm text-[12.5px]">
              <thead className="sr-only">
                <tr>
                  <th scope="col">{t.rate}</th>
                  <th scope="col">{t.base}</th>
                  <th scope="col">{t.tax}</th>
                </tr>
              </thead>
              <tbody>
                {vatBreakdown(invoice.lines).map((r) => (
                  <tr key={r.rate}>
                    <td className="py-1 pr-3 font-mono tabular-nums">{pct(r.rate)}</td>
                    <td className="py-1 pr-3 text-right text-muted-foreground tabular-nums">
                      {t.base} {m(r.base)}
                    </td>
                    <td className="py-1 text-right tabular-nums">{m(r.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {invoice.iban ? (
              <p className="mt-2 flex flex-wrap gap-x-2 text-[12.5px] text-muted-foreground">
                {t.pay}
                <span className="font-mono text-foreground">{maskIban(invoice.iban)}</span>
              </p>
            ) : null}
          </div>
          <dl className="relative grid content-start gap-1.5 rounded-lg bg-[var(--surface-2,var(--muted))] p-4 text-[13px]">
            <CornerTicks />
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t.net}</dt>
              <dd className="tabular-nums">{m(totals.net)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{t.totalVat}</dt>
              <dd className="tabular-nums">{m(totals.vat)}</dd>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between border-t border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] pt-2.5">
              <dt className="font-medium">{t.gross}</dt>
              <dd className="text-[18px] font-semibold tracking-[-0.02em] tabular-nums">{m(totals.gross)}</dd>
            </div>
          </dl>
        </div>
        {invoice.note ? <p className="text-[12.5px] leading-relaxed text-muted-foreground">{invoice.note}</p> : null}
      </div>

      <div id={`${ids}-p-data`} role="tabpanel" aria-labelledby={`${ids}-t-data`} hidden={tab !== "data"} className="grid gap-3 p-4 @[40rem]:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="max-w-[46ch] text-[12.5px] leading-relaxed text-muted-foreground">{t.xmlNote}</p>
          <button type="button" onClick={copy} className={cn("h-8 shrink-0 rounded-md bg-[var(--surface-2,var(--muted))] px-3 text-[12.5px] text-muted-foreground hover:text-foreground", FOCUS)}>
            <span aria-live="polite">{copied ? t.copied : t.copy}</span>
          </button>
        </div>
        <pre tabIndex={0} aria-label="XML" className={cn("max-h-[360px] overflow-auto rounded-lg bg-background p-4 font-mono text-[11.5px] leading-[1.65] text-muted-foreground", FOCUS)}>
          {xmlText.split("\n").map((line, i) => (
            <span key={i} className="block">
              <span aria-hidden="true" className="mr-4 inline-block w-6 text-right text-[var(--faint,var(--muted-foreground))] select-none">
                {i + 1}
              </span>
              {line.split(/(<\/?[a-z]+:[A-Za-z]+)/).map((part, j) =>
                /^<\/?[a-z]+:/.test(part) ? (
                  <span key={j} className="text-foreground">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </span>
          ))}
        </pre>
      </div>

      <div id={`${ids}-p-checks`} role="tabpanel" aria-labelledby={`${ids}-t-checks`} hidden={tab !== "checks"} className="grid gap-3 p-4 @[40rem]:p-6">
        <p className="font-mono text-[11px] tracking-[0.04em] text-muted-foreground">{t.passed(passed, checks.length)}</p>
        <ul className="grid gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
          {checks.map((c) => (
            <li key={c.id} className="flex items-start gap-3 bg-[var(--surface-1,var(--card))] px-4 py-3">
              {c.ok ? (
                <Rosette size={16} className="mt-px" />
              ) : (
                <span aria-hidden="true" className="mt-px grid size-4 shrink-0 place-items-center rounded-full bg-destructive">
                  <svg viewBox="0 0 16 16" className="size-2.5">
                    <path d="M5 5l6 6M11 5l-6 6" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
              )}
              <span className="grid gap-0.5">
                <span className="text-[13.5px]">
                  <span className="sr-only">{c.ok ? `${t.ok} : ` : `${t.ko} : `}</span>
                  {c.label}
                </span>
                {c.detail ? <span className="text-[12.5px] text-destructive">{c.detail}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Party({ title, p, t }: { title: string; p: EInvoiceParty; t: (typeof TEXT)["fr"] }) {
  return (
    <div className="grid content-start gap-1">
      <p className="font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">{title}</p>
      <p className="text-[15px] font-semibold tracking-[-0.01em]">{p.name}</p>
      <p className="text-[13px] leading-relaxed text-muted-foreground">{p.address}</p>
      <dl className="mt-1 grid gap-0.5 font-mono text-[11.5px]">
        {p.siren ? (
          <div className="flex gap-2">
            <dt className="w-10 text-muted-foreground">{t.siren}</dt>
            <dd className="tabular-nums">{p.siren}</dd>
          </div>
        ) : null}
        {p.vatId ? (
          <div className="flex gap-2">
            <dt className="w-10 text-muted-foreground">{t.vat}</dt>
            <dd className="tabular-nums">{p.vatId}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
