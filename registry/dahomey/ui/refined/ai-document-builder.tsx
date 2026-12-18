"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, Rosette, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";
import { money } from "@/components/dahomey/refined/screens-core";

export type DraftLine = { label: string; quantity: number; /** Minor units. */ unit: number };
export type DraftDocument = { kind: string; number: string; client: string; lines: DraftLine[]; /** Tax rate, 0.18 for 18 %. */ taxRate?: number; note?: string };

const TEXT = {
  fr: {
    you: "Toi",
    item: "Article",
    assistant: "Assistant",
    building: "Préparation du document",
    ready: "Le brouillon est prêt. Relis-le, puis crée-le ou demande une modification.",
    create: "Créer le document",
    refine: "Demander une modification",
    placeholder: "Ex. : ajoute la livraison, retire la remise…",
    send: "Envoyer",
    qty: "Qté",
    unit: "Prix unitaire",
    total: "Total",
    subtotal: "Sous-total HT",
    tax: (r: number) => `TVA ${Math.round(r * 100)} %`,
    grand: "Total TTC",
    draft: "Brouillon",
    replay: "Rejouer",
    preview: "Aperçu du document",
    step: { waiting: "en attente", running: "en cours", done: "fait" },
  },
  en: {
    you: "You",
    item: "Item",
    assistant: "Assistant",
    building: "Preparing the document",
    ready: "The draft is ready. Read it, then create it or ask for a change.",
    create: "Create the document",
    refine: "Ask for a change",
    placeholder: "E.g. add delivery, drop the discount…",
    send: "Send",
    qty: "Qty",
    unit: "Unit price",
    total: "Total",
    subtotal: "Subtotal",
    tax: (r: number) => `Tax ${Math.round(r * 100)} %`,
    grand: "Total incl. tax",
    draft: "Draft",
    replay: "Replay",
    preview: "Document preview",
    step: { waiting: "waiting", running: "running", done: "done" },
  },
};

/**
 * How far a build is at tick `n`: steps first (one per tick), the lines arriving one per tick
 * while the second step runs, then done. Pure, so a script can be tested.
 */
export function buildAt(n: number, steps: number, lines: number) {
  const linesStart = Math.max(0, Math.min(1, steps - 1));
  const stepDone = n < linesStart ? n : n < linesStart + lines ? linesStart : Math.min(steps, n - lines + 1);
  const shownLines = Math.max(0, Math.min(lines, n - linesStart + 1));
  const done = stepDone >= steps;
  return { stepDone, shownLines: n < linesStart ? 0 : shownLines, done, total: steps + lines - 1 };
}

/**
 * A document drafted by an assistant, shown as it is built: the request in the conversation,
 * the assistant's steps lighting up one after another, and beside them the quote or invoice
 * filling line by line with its totals. When it is ready, « Create » hands you the document and a
 * field asks for a change. It plays a script you give (`steps`, `document`) at `interval`, or
 * follows your own progress with `tick`. Rests off screen; under prefers-reduced-motion it shows
 * the finished draft.
 */
export function AiDocumentBuilder({
  prompt,
  steps,
  document: doc,
  tick,
  interval = 750,
  currency = "EUR",
  onCreate,
  onRefine,
  locale = "fr",
  className,
}: {
  prompt: string;
  /** What the assistant does, in order: « Lire la demande ». */
  steps: string[];
  document: DraftDocument;
  /** Drive the progress yourself (0 to steps + lines). Default: it plays on its own. */
  tick?: number;
  interval?: number;
  currency?: string;
  onCreate?: (doc: DraftDocument) => void;
  onRefine?: (text: string) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-US";
  const uid = React.useId();
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const onScreen = useOnScreen(ref, 0.25);
  const [own, setOwn] = React.useState(0);
  const [refine, setRefine] = React.useState("");
  const end = Math.max(0, steps.length + doc.lines.length - 1);
  const n = reduced ? end : (tick ?? own);
  const s = buildAt(n, steps.length, doc.lines.length);

  React.useEffect(() => {
    if (tick !== undefined || reduced || !onScreen || own >= end) return;
    const id = window.setTimeout(
      () => {
        if (document.visibilityState === "visible") setOwn((v) => v + 1);
        else setOwn((v) => v);
      },
      own === 0 ? interval * 1.4 : interval,
    );
    return () => window.clearTimeout(id);
  }, [tick, reduced, onScreen, own, end, interval]);

  const fmt = (v: number) => money(v, currency, tag);
  const lines = doc.lines.slice(0, s.shownLines);
  const subtotal = lines.reduce((a, l) => a + l.quantity * l.unit, 0);
  const tax = Math.round(subtotal * (doc.taxRate ?? 0));

  return (
    <div ref={ref} className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="grid @[760px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <section
          aria-label={t.assistant}
          className="grid content-start gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-4 @[760px]:border-r @[760px]:border-b-0"
        >
          <div className="justify-self-end rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-[13.5px] leading-snug text-primary-foreground">
            <span className="sr-only">{t.you} : </span>
            {prompt}
          </div>
          <div className="grid gap-2">
            <p className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">
              <span aria-hidden="true" className="size-1.5 rotate-45 bg-primary" />
              {t.building}
            </p>
            <ol className="grid gap-1.5">
              {steps.map((label, i) => {
                const state = i < s.stepDone ? "done" : i === s.stepDone && !s.done ? "running" : "waiting";
                return (
                  <li
                    key={label}
                    className={cn("flex items-center gap-2.5 text-[13px] transition-colors motion-reduce:transition-none", state === "waiting" && "text-muted-foreground")}
                  >
                    <span aria-hidden="true" className="grid size-4 place-items-center">
                      {state === "done" ? (
                        <Rosette size={15} />
                      ) : state === "running" ? (
                        <span className="size-3 animate-spin rounded-full border-[1.5px] border-primary border-t-transparent motion-reduce:animate-none" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-[color-mix(in_srgb,var(--foreground)_25%,transparent)]" />
                      )}
                    </span>
                    {label}
                    <span className="sr-only">, {t.step[state]}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-live="polite">
            {s.done ? (
              <div className="grid gap-3">
                <p className="text-[13.5px] leading-relaxed">{t.ready}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => onCreate?.(doc)} className={cn("h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground", FOCUS)}>
                    {t.create}
                  </button>
                  {tick === undefined && !reduced ? (
                    <button type="button" onClick={() => setOwn(0)} className={cn("h-9 rounded-lg px-3 text-[13px] text-muted-foreground hover:text-foreground", FOCUS)}>
                      {t.replay}
                    </button>
                  ) : null}
                </div>
                {onRefine ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!refine.trim()) return;
                      onRefine(refine.trim());
                      setRefine("");
                    }}
                    className="flex items-center gap-1 rounded-lg bg-[var(--surface-2,var(--muted))] p-1 focus-within:ring-2 focus-within:ring-ring"
                  >
                    <label htmlFor={`${uid}-r`} className="sr-only">
                      {t.refine}
                    </label>
                    <input
                      id={`${uid}-r`}
                      value={refine}
                      onChange={(e) => setRefine(e.target.value)}
                      placeholder={t.placeholder}
                      className="h-8 min-w-0 flex-1 bg-transparent px-2 text-[13px] outline-none placeholder:text-muted-foreground"
                    />
                    <button type="submit" aria-label={t.send} className={cn("grid size-8 place-items-center rounded-md bg-foreground text-background", FOCUS)}>
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                        <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </form>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        <section aria-label={t.preview} className="bg-[var(--surface-2,var(--muted))] p-3 sm:p-5">
          <div className="mx-auto max-w-[560px] rounded-lg bg-background p-4 shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.02em]">{doc.kind}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{doc.number}</p>
              </div>
              <span
                className={cn(
                  "rounded-md px-2 py-1 font-mono text-[10px] tracking-[0.06em] uppercase",
                  s.done
                    ? "bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-[color-mix(in_oklab,var(--primary),var(--foreground)_30%)]"
                    : "bg-[var(--surface-2,var(--muted))] text-muted-foreground",
                )}
              >
                {t.draft}
              </span>
            </div>
            <p className="mt-3 text-[13px]">{doc.client}</p>
            <table className="mt-4 w-full table-fixed border-collapse text-[12.5px]">
              <thead>
                <tr className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground uppercase">
                  <th scope="col" className="pb-2 text-left font-normal">
                    <span className="sr-only">{t.item}</span>
                  </th>
                  <th scope="col" className="w-10 pb-2 text-right font-normal">
                    {t.qty}
                  </th>
                  <th scope="col" className="hidden w-[96px] pb-2 text-right font-normal @[480px]:table-cell">
                    {t.unit}
                  </th>
                  <th scope="col" className="w-[104px] pb-2 text-right font-normal">
                    {t.total}
                  </th>
                </tr>
              </thead>
              <tbody>
                {doc.lines.map((l, i) => {
                  const shown = i < s.shownLines;
                  return (
                    <tr key={l.label} className="border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
                      <td className="py-2 pr-2">
                        {shown ? (
                          <span className="block truncate">{l.label}</span>
                        ) : (
                          <span aria-hidden="true" className="block h-3 w-3/4 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" />
                        )}
                      </td>
                      <td className="py-2 text-right font-mono tabular-nums">{shown ? l.quantity : ""}</td>
                      <td className="hidden py-2 text-right font-mono tabular-nums @[480px]:table-cell">{shown ? fmt(l.unit) : ""}</td>
                      <td className="py-2 text-right font-mono tabular-nums">{shown ? fmt(l.quantity * l.unit) : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <dl className="mt-3 grid justify-end gap-1 border-t border-[color-mix(in_srgb,var(--foreground)_12%,transparent)] pt-3 text-[12.5px]">
              <div className="grid grid-cols-[auto_112px] gap-4">
                <dt className="text-muted-foreground">{t.subtotal}</dt>
                <dd className="text-right font-mono tabular-nums">{fmt(subtotal)}</dd>
              </div>
              {doc.taxRate ? (
                <div className="grid grid-cols-[auto_112px] gap-4">
                  <dt className="text-muted-foreground">{t.tax(doc.taxRate)}</dt>
                  <dd className="text-right font-mono tabular-nums">{fmt(tax)}</dd>
                </div>
              ) : null}
              <div className="grid grid-cols-[auto_112px] gap-4 text-[14px] font-semibold">
                <dt>{t.grand}</dt>
                <dd className="text-right font-mono tabular-nums">{fmt(subtotal + tax)}</dd>
              </div>
            </dl>
            {doc.note && s.done ? <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">{doc.note}</p> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
