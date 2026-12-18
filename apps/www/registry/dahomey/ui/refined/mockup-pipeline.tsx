"use client";

import { LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatMoney, pipelineAt, stageTotals, type PipelineDeal, type PipelineMove } from "@/components/dahomey/refined/refined-core";
import { MockupFrame } from "@/components/dahomey/refined/mockup-frame";
import { Initials, Rosette, useOnScreen, useReducedMotionPref, useStepper } from "@/components/dahomey/refined/refined-ui";

export type { PipelineDeal, PipelineMove };

/**
 * A product mockup of a sales pipeline that plays by itself: every `interval` ms the script
 * moves one deal to its next column, the card gliding across while the column totals update;
 * the last column marks its deals with the rosette. The script loops. Paused off screen and in a
 * hidden tab; under prefers-reduced-motion it shows the end of the script, still.
 */
export function MockupPipeline({
  stages,
  deals,
  moves,
  currency = "EUR",
  locale = "fr-FR",
  interval = 1900,
  path = ["app", "ventes", "pipeline"],
  label = "Maquette animée : un pipeline de ventes dont les affaires avancent d'une colonne à l'autre.",
  status = "Démo",
  title = "Pipeline",
  countLabel = (n: number) => `${n} affaire${n > 1 ? "s" : ""}`,
  className,
}: {
  /** Column ids and titles, in order; the last one is « won ». */
  stages: { id: string; title: string }[];
  /** The deals at the start; `amount` in minor units. */
  deals: (PipelineDeal & { owner?: string })[];
  /** The script: each step moves one deal to a stage. */
  moves: PipelineMove[];
  currency?: string;
  locale?: string;
  interval?: number;
  path?: string[];
  label?: string;
  status?: string;
  /** The board's title. */
  title?: string;
  /** How the deal count reads: n => « 8 affaires ». */
  countLabel?: (count: number) => string;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref, 0.25);
  const reduced = useReducedMotionPref();
  const [step] = useStepper(interval, onScreen && !reduced);
  const now = pipelineAt(deals, moves, reduced ? moves.length : step);
  const moved = reduced || moves.length === 0 ? null : moves[(step % (moves.length + 1)) - 1]?.id ?? null;
  const totals = stageTotals(now, stages.map((s) => s.id));
  const owners = Object.fromEntries(deals.map((d) => [d.id, d.owner ?? d.name]));
  const last = stages[stages.length - 1]?.id;
  const sum = now.reduce((n, d) => n + d.amount, 0);
  const won = now.filter((d) => d.stage === last).reduce((n, d) => n + d.amount, 0);

  return (
    <div ref={ref} className={className}>
      <MockupFrame path={path} label={label} status={status} designWidth={680} designHeight={392}>
        <div className="flex h-full flex-col p-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[15px] font-semibold tracking-[-0.01em]">{title}</p>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                {countLabel(now.length)} · {formatMoney(sum, currency, locale)}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{stages[stages.length - 1]?.title}</p>
              <motion.p key={won} initial={reduced ? false : { opacity: 0.4, y: 3 }} animate={{ opacity: 1, y: 0 }} className="text-[15px] font-semibold text-[color-mix(in_oklab,var(--primary),var(--foreground)_25%)] tabular-nums">
                {formatMoney(won, currency, locale)}
              </motion.p>
            </div>
          </div>
          <LayoutGroup>
            <div className="mt-3.5 grid min-h-0 flex-1 gap-2" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
              {stages.map((stage) => {
                const cards = now.filter((d) => d.stage === stage.id);
                const isWon = stage.id === last;
                return (
                  <div key={stage.id} className="flex min-h-0 flex-col rounded-lg bg-[color-mix(in_srgb,var(--foreground)_3.5%,transparent)] p-1.5">
                    <div className="px-1.5 pt-1 pb-2">
                      <span className="flex items-center gap-1.5 text-[11.5px] font-medium whitespace-nowrap">
                        <span className={cn("size-1.5 shrink-0 rounded-full", isWon ? "bg-primary" : "bg-[color-mix(in_srgb,var(--foreground)_35%,transparent)]")} />
                        <span className="truncate">{stage.title}</span>
                        <span className="ml-auto font-mono text-[10px] text-muted-foreground">{cards.length}</span>
                      </span>
                      <motion.span key={totals[stage.id]} initial={reduced ? false : { opacity: 0.3 }} animate={{ opacity: 1 }} className="mt-0.5 block pl-3 font-mono text-[10px] text-muted-foreground tabular-nums">
                        {formatMoney(totals[stage.id], currency, locale)}
                      </motion.span>
                    </div>
                    <div className="grid content-start gap-1.5">
                      {cards.map((d) => (
                        <motion.div
                          key={d.id}
                          layoutId={`deal-${d.id}`}
                          layout={!reduced}
                          transition={{ type: "spring", stiffness: 260, damping: 30 }}
                          className={cn(
                            "rounded-md bg-[var(--surface-1,var(--card))] px-2.5 py-2 shadow-[0_1px_0_color-mix(in_srgb,var(--foreground)_6%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_7%,transparent)]",
                            moved === d.id && "shadow-[inset_0_0_0_1px_var(--primary)]",
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="truncate text-[12px] leading-tight font-medium">{d.name}</span>
                            {isWon ? <Rosette size={13} /> : null}
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="font-mono text-[11px] tabular-nums">{formatMoney(d.amount, currency, locale)}</span>
                            <Initials name={owners[d.id]} size={18} />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      </MockupFrame>
    </div>
  );
}
