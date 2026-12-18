"use client";

import { AnimatePresence, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatMoney, invoiceAt, linesTotal, type InvoiceLine } from "@/components/dahomey/refined/refined-core";
import { MockupFrame } from "@/components/dahomey/refined/mockup-frame";
import { Rosette, useOnScreen, useReducedMotionPref, useStepper } from "@/components/dahomey/refined/refined-ui";

export type { InvoiceLine };

const TEXT = {
  fr: { invoice: "Facture", to: "Pour", qty: "Qté", unit: "Prix", amount: "Montant", total: "Total", draft: "Brouillon", sent: "Envoyée", paid: "Payée", paidOn: "Réglée par virement" },
  en: { invoice: "Invoice", to: "To", qty: "Qty", unit: "Price", amount: "Amount", total: "Total", draft: "Draft", sent: "Sent", paid: "Paid", paidOn: "Paid by bank transfer" },
};

/**
 * A product mockup of an invoice that writes itself: its lines arrive one by one while the total
 * climbs, then it is sent, then paid (the status turns to the rosette), then it starts over.
 * Paused off screen and in a hidden tab; under prefers-reduced-motion it shows the paid invoice,
 * still. Amounts are integer minor units.
 */
export function MockupInvoice({
  number,
  client,
  lines,
  currency = "EUR",
  locale = "fr",
  interval = 1500,
  path = ["app", "factures", "nouvelle"],
  label,
  status = "Démo",
  className,
}: {
  /** « F-2026-042 ». */
  number: string;
  client: { name: string; address?: string };
  lines: InvoiceLine[];
  currency?: string;
  locale?: "fr" | "en";
  interval?: number;
  path?: string[];
  label?: string;
  status?: string;
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.25);
  const reduced = useReducedMotionPref();
  const [step] = useStepper(interval, onScreen && !reduced);
  const at = invoiceAt(lines.length, reduced ? lines.length + 1 : step);
  const total = linesTotal(lines, at.lines);
  const phase = { drafting: { text: t.draft, tone: "var(--muted-foreground)" }, sent: { text: t.sent, tone: "var(--brand-2)" }, paid: { text: t.paid, tone: "var(--primary)" } }[at.phase];

  return (
    <div ref={ref} className={className}>
      <MockupFrame
        path={path}
        status={status}
        label={label ?? (locale === "fr" ? "Maquette animée : une facture dont les lignes s'ajoutent, puis qui est envoyée et payée." : "Animated mockup: an invoice whose lines add up, then sent and paid.")}
        designWidth={520}
        designHeight={468}
      >
        <div className="flex h-full justify-center bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] px-5 pt-5">
          <div className="flex w-full max-w-[480px] flex-col rounded-t-lg bg-[var(--background)] px-7 pt-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_8%,transparent)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">{t.invoice}</p>
                <p className="mt-1 text-[17px] font-semibold tracking-[-0.02em]">{number}</p>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={at.phase}
                  initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="inline-flex h-6 items-center gap-1.5 rounded-full pr-2.5 pl-2 text-[11.5px] font-medium"
                  style={{ color: `color-mix(in oklab, ${phase.tone}, var(--foreground) 30%)`, backgroundColor: `color-mix(in oklab, ${phase.tone} 14%, transparent)` }}
                >
                  {at.phase === "paid" ? <Rosette size={13} /> : <span className="size-1.5 rounded-full" style={{ backgroundColor: phase.tone }} />}
                  {phase.text}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="mt-5 text-[12px] leading-snug">
              <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{t.to}</p>
              <p className="mt-1 font-medium">{client.name}</p>
              {client.address ? <p className="text-muted-foreground">{client.address}</p> : null}
            </div>
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_40px_80px_90px] gap-x-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pb-1.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
              <span />
              <span className="text-right">{t.qty}</span>
              <span className="text-right">{t.unit}</span>
              <span className="text-right">{t.amount}</span>
            </div>
            <div className="min-h-[124px]">
              <AnimatePresence initial={false}>
                {lines.slice(0, at.lines).map((l, i) => (
                  <motion.div
                    key={l.label + i}
                    initial={reduced ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
                    className="grid grid-cols-[minmax(0,1fr)_40px_80px_90px] gap-x-3 border-b border-[color-mix(in_srgb,var(--foreground)_6%,transparent)] py-2 text-[12px] tabular-nums"
                  >
                    <span className="truncate">{l.label}</span>
                    <span className="text-right text-muted-foreground">{l.quantity}</span>
                    <span className="text-right text-muted-foreground">{formatMoney(l.unit, currency, tag)}</span>
                    <span className="text-right">{formatMoney(Math.round(l.quantity * l.unit), currency, tag)}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <p className={cn("flex items-center gap-1.5 text-[11.5px] text-muted-foreground transition-opacity duration-300", at.phase === "paid" ? "opacity-100" : "opacity-0")}>
                <Rosette size={12} />
                {t.paidOn}
              </p>
              <div className="text-right">
                <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{t.total}</p>
                <motion.p key={total} initial={reduced ? false : { opacity: 0.5, y: 2 }} animate={{ opacity: 1, y: 0 }} className="text-[22px] font-semibold tracking-[-0.03em] tabular-nums">
                  {formatMoney(total, currency, tag)}
                </motion.p>
              </div>
            </div>
          </div>
        </div>
      </MockupFrame>
    </div>
  );
}
