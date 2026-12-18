// Copyright (c) 2025-2026 Probo Inc <hello@probo.com>.
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

/*
 * Risk matrix: likelihood × impact, the number of risks per cell, three severity levels.
 * Adapted for Dahomey Design from Probo's RisksChart, constants and risk helpers
 * (packages/ui/src/Molecules/Risks, packages/helpers/src/risk.ts): same cell placement, the
 * same severity bands scaled to the matrix size, the inherent / residual / net views and the
 * cell selection. Changed: no i18next, router or Probo atoms; French and English labels; the
 * theme colour in three intensities instead of success / warning / danger; the risks of the
 * picked cell listed under the grid; a data table for screen readers.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ink, tint } from "./chart-core";
import { ChartFrame } from "./chart-frame";

export type RiskView = "inherent" | "residual" | "net";

export type Risk = {
  id: string;
  name: string;
  inherentLikelihood?: number;
  inherentImpact?: number;
  residualLikelihood?: number;
  residualImpact?: number;
  netLikelihood?: number;
  netImpact?: number;
};

export type RiskCell = { likelihood: number; impact: number };

export type RiskMatrixProps = {
  risks: Risk[];
  /** Accessible name. Default « Matrice des risques ». */
  label?: string;
  /** Which scores place the risks, controlled. */
  view?: RiskView;
  defaultView?: RiskView;
  onViewChange?: (view: RiskView) => void;
  /** Views offered in the switch. Default all three; one hides the switch. */
  views?: RiskView[];
  /** Matrix size. Default 5 × 5. */
  size?: { rows: number; cols: number };
  /** Picked cell, controlled. */
  selected?: RiskCell | null;
  onSelectedChange?: (cell: RiskCell | null) => void;
  /** Renders a risk in the list of the picked cell (a link to its page, for instance). */
  renderRisk?: (risk: Risk) => React.ReactNode;
  locale?: "fr" | "en";
  className?: string;
};

// Severity bands of a 5×5 matrix (low < 5, high < 15, else critical), scaled by the largest product.
const HIGH_RATIO = 5 / 25;
const CRITICAL_RATIO = 15 / 25;

/** Severity of a score: 0 low, 1 high, 2 critical. */
export function riskLevel(score: number, size: { rows: number; cols: number } = { rows: 5, cols: 5 }): 0 | 1 | 2 {
  const max = size.rows * size.cols;
  if (score >= max * CRITICAL_RATIO) return 2;
  if (score >= max * HIGH_RATIO) return 1;
  return 0;
}

/** The cell of a risk in a view, or null when it has no score there or is out of the matrix. */
export function riskCell(risk: Risk, view: RiskView, size: { rows: number; cols: number } = { rows: 5, cols: 5 }): RiskCell | null {
  const pair =
    view === "net"
      ? [risk.netLikelihood, risk.netImpact]
      : view === "residual"
        ? [risk.residualLikelihood, risk.residualImpact]
        : [risk.inherentLikelihood, risk.inherentImpact];
  const [likelihood, impact] = pair;
  const inMatrix = (v: number | undefined, max: number): v is number => v != null && Number.isInteger(v) && v >= 1 && v <= max;
  if (!inMatrix(likelihood, size.cols) || !inMatrix(impact, size.rows)) return null;
  return { likelihood, impact };
}

const TEXT = {
  fr: {
    label: "Matrice des risques",
    views: { inherent: "Inhérent", residual: "Résiduel", net: "Net" },
    impact: "Impact",
    likelihood: "Vraisemblance",
    levels: ["Faible", "Élevé", "Critique"],
    impacts5: ["Négligeable", "Faible", "Modéré", "Important", "Catastrophique"],
    likelihoods5: ["Improbable", "Rare", "Occasionnelle", "Probable", "Fréquente"],
    risks: (n: number) => (n > 1 ? `${n} risques` : n === 1 ? "1 risque" : "aucun risque"),
    score: "Score",
    pick: "Choisis une case pour voir ses risques.",
    view: "Vue",
  },
  en: {
    label: "Risk matrix",
    views: { inherent: "Inherent", residual: "Residual", net: "Net" },
    impact: "Impact",
    likelihood: "Likelihood",
    levels: ["Low", "High", "Critical"],
    impacts5: ["Negligible", "Low", "Moderate", "Significant", "Catastrophic"],
    likelihoods5: ["Improbable", "Remote", "Occasional", "Probable", "Frequent"],
    risks: (n: number) => (n > 1 ? `${n} risks` : n === 1 ? "1 risk" : "no risk"),
    score: "Score",
    pick: "Pick a cell to see its risks.",
    view: "View",
  },
} as const;

/** Cell colours: empty cells and filled cells, per level, from the theme's primary colour. */
const EMPTY = [ink(5), tint("var(--primary)", 9), tint("var(--primary)", 16)];
const FILLED = [tint("var(--primary)", 30), tint("var(--primary)", 60), "var(--primary)"];

export function RiskMatrix({
  risks,
  label,
  view,
  defaultView = "inherent",
  onViewChange,
  views = ["inherent", "residual", "net"],
  size = { rows: 5, cols: 5 },
  selected,
  onSelectedChange,
  renderRisk,
  locale = "fr",
  className,
}: RiskMatrixProps) {
  const t = TEXT[locale];
  const name = label ?? t.label;
  const [innerView, setInnerView] = React.useState<RiskView>(defaultView);
  const [innerCell, setInnerCell] = React.useState<RiskCell | null>(null);
  const current = view ?? innerView;
  const cell = selected !== undefined ? selected : innerCell;
  const setView = (v: RiskView) => {
    if (view === undefined) setInnerView(v);
    onViewChange?.(v);
  };
  const setCell = (c: RiskCell | null) => {
    if (selected === undefined) setInnerCell(c);
    onSelectedChange?.(c);
  };

  const byCell = React.useMemo(() => {
    const map = new Map<string, Risk[]>();
    for (const risk of risks) {
      const c = riskCell(risk, current, size);
      if (!c) continue;
      const key = `${c.impact}-${c.likelihood}`;
      map.set(key, [...(map.get(key) ?? []), risk]);
    }
    return map;
  }, [risks, current, size]);

  const impacts = Array.from({ length: size.rows }, (_, i) => size.rows - i); // highest impact on top
  const likelihoods = Array.from({ length: size.cols }, (_, i) => i + 1);
  const impactName = (v: number) => (size.rows === 5 ? t.impacts5[v - 1] : String(v));
  const likelihoodName = (v: number) => (size.cols === 5 ? t.likelihoods5[v - 1] : String(v));
  const picked = cell ? (byCell.get(`${cell.impact}-${cell.likelihood}`) ?? []) : [];

  const placed = [...byCell.values()].reduce((s, l) => s + l.length, 0);
  const perLevel = [0, 0, 0];
  for (const [key, list] of byCell) {
    const [imp, lik] = key.split("-").map(Number);
    perLevel[riskLevel(imp * lik, size)] += list.length;
  }
  const summary =
    locale === "fr"
      ? `Vue ${t.views[current].toLowerCase()} : ${t.risks(placed)} placés, dont ${perLevel[2]} critiques, ${perLevel[1]} élevés et ${perLevel[0]} faibles.`
      : `${t.views[current]} view: ${t.risks(placed)} placed, ${perLevel[2]} critical, ${perLevel[1]} high and ${perLevel[0]} low.`;
  const table = {
    head: [`${t.impact} \\ ${t.likelihood}`, ...likelihoods.map((l) => `${likelihoodName(l)} (${l})`)],
    rows: impacts.map((imp) => [`${impactName(imp)} (${imp})`, ...likelihoods.map((lik) => String(byCell.get(`${imp}-${lik}`)?.length ?? 0))]),
  };

  return (
    <ChartFrame label={name} summary={summary} table={table} className={cn("grid gap-4", className)} data-slot="risk-matrix">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {views.length > 1 ? (
          <div role="radiogroup" aria-label={t.view} className="inline-flex h-8 items-center gap-0.5 rounded-md bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] p-0.5">
            {views.map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={current === v}
                tabIndex={current === v ? 0 : -1}
                onClick={() => setView(v)}
                onKeyDown={(e) => {
                  const i = views.indexOf(current);
                  const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? views[(i + 1) % views.length] : e.key === "ArrowLeft" || e.key === "ArrowUp" ? views[(i - 1 + views.length) % views.length] : null;
                  if (!next) return;
                  e.preventDefault();
                  setView(next);
                  (e.currentTarget.parentElement?.querySelector(`[data-view="${next}"]`) as HTMLElement | null)?.focus();
                }}
                data-view={v}
                className="h-7 cursor-pointer rounded-[5px] px-2.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70 aria-checked:bg-card aria-checked:text-foreground motion-reduce:transition-none"
              >
                {t.views[v]}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <ul aria-hidden="true" className="flex items-center gap-3 text-[12px] text-muted-foreground">
          {t.levels.map((lvl, i) => (
            <li key={lvl} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px]" style={{ background: FILLED[i] }} />
              {lvl}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex w-full max-w-[540px] gap-2.5">
        <div aria-hidden="true" className="flex shrink-0 items-center text-[11px] font-medium tracking-[0.05em] text-muted-foreground uppercase [writing-mode:vertical-rl] rotate-180">
          {t.impact}
        </div>
        <div className="min-w-0 flex-1">
          <div className="grid gap-1" style={{ gridTemplateColumns: `minmax(0,auto) repeat(${size.cols}, minmax(0, 1fr))` }}>
            {impacts.map((imp) => (
              <React.Fragment key={imp}>
                <div aria-hidden="true" className="flex items-center justify-end pr-1.5 font-mono text-[11px] text-muted-foreground">
                  <span className="hidden sm:inline">{impactName(imp)}&nbsp;</span>
                  {imp}
                </div>
                {likelihoods.map((lik) => {
                  const list = byCell.get(`${imp}-${lik}`) ?? [];
                  const level = riskLevel(imp * lik, size);
                  const on = cell?.impact === imp && cell.likelihood === lik;
                  const filled = list.length > 0;
                  const cls = cn(
                    "flex aspect-square min-h-8 items-center justify-center rounded-lg text-[14px] font-semibold tabular-nums transition-[outline-color,filter] duration-150 motion-reduce:transition-none",
                    filled && level === 2 ? "text-[var(--primary-foreground)]" : "text-foreground",
                  );
                  const style = { background: filled ? FILLED[level] : EMPTY[level] };
                  if (!filled) return <div key={lik} aria-hidden="true" className={cls} style={style} />;
                  return (
                    <button
                      key={lik}
                      type="button"
                      aria-pressed={on}
                      aria-label={`${t.risks(list.length)}, ${t.likelihood.toLowerCase()} ${lik}, ${t.impact.toLowerCase()} ${imp}, ${t.levels[level].toLowerCase()}`}
                      onClick={() => setCell(on ? null : { impact: imp, likelihood: lik })}
                      className={cn(cls, "cursor-pointer outline-2 outline-offset-2 outline-transparent hover:brightness-110 focus-visible:outline-ring aria-pressed:outline-foreground")}
                      style={style}
                    >
                      {list.length}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
            <div />
            {likelihoods.map((lik) => (
              <div key={lik} aria-hidden="true" className="mt-1 truncate text-center font-mono text-[11px] text-muted-foreground">
                {lik}
                <span className="hidden lg:inline"> {likelihoodName(lik)}</span>
              </div>
            ))}
          </div>
          <p aria-hidden="true" className="mt-2 text-center text-[11px] font-medium tracking-[0.05em] text-muted-foreground uppercase">
            {t.likelihood}
          </p>
        </div>
      </div>

      <div aria-live="polite" className="min-h-10 rounded-lg bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)] px-3 py-2.5 text-[13px]">
        {cell ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2 text-muted-foreground">
              <span className="font-medium text-foreground">{t.risks(picked.length)}</span>
              <span>
                {t.likelihood} {cell.likelihood} × {t.impact.toLowerCase()} {cell.impact} · {t.score} {cell.likelihood * cell.impact} · {t.levels[riskLevel(cell.likelihood * cell.impact, size)]}
              </span>
            </p>
            <ul className="mt-1.5 grid gap-1">
              {picked.map((r) => (
                <li key={r.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full" style={{ background: FILLED[riskLevel(cell.likelihood * cell.impact, size)] }} />
                  {renderRisk ? renderRisk(r) : r.name}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-muted-foreground">{t.pick}</p>
        )}
      </div>
    </ChartFrame>
  );
}
