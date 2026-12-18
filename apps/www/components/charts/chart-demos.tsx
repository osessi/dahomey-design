"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatPercent, formatValue } from "@/registry/dahomey/ui/charts/chart-core";
import { BarList } from "@/registry/dahomey/ui/charts/bar-list";
import { AreaChart } from "@/registry/dahomey/ui/charts/chart-area";
import { BarChart } from "@/registry/dahomey/ui/charts/chart-bar";
import { LineChart } from "@/registry/dahomey/ui/charts/chart-line";
import { DonutChart } from "@/registry/dahomey/ui/charts/chart-donut";
import { RadarChart } from "@/registry/dahomey/ui/charts/chart-radar";
import { RadialChart } from "@/registry/dahomey/ui/charts/chart-radial";
import { Gauge } from "@/registry/dahomey/ui/charts/gauge";
import { Heatmap } from "@/registry/dahomey/ui/charts/heatmap";
import { KpiTile } from "@/registry/dahomey/ui/charts/kpi-tile";
import { ProgressRing } from "@/registry/dahomey/ui/charts/progress-ring";
import { RiskMatrix } from "@/registry/dahomey/ui/charts/risk-matrix";
import { Sankey } from "@/registry/dahomey/ui/charts/sankey";
import { Sparkline } from "@/registry/dahomey/ui/charts/sparkline";
import {
  ACTIVITY,
  CHANNELS,
  DAILY_VISITS,
  GOALS,
  JOURNEY,
  LATENCY,
  MONTHLY_REVENUE,
  RISKS,
  SIGNUPS_BY_CHANNEL,
  SKILLS,
  TOP_COUNTRIES,
  TOP_PAGES,
  trendTo,
} from "./sample-data";

export type DemoSize = "full" | "card";

const EUR = { suffix: " €" } as const;
const VISITS_NOW = DAILY_VISITS.reduce((sum, d) => sum + d.visites, 0);
const VISITS_BEFORE = DAILY_VISITS.reduce((sum, d) => sum + d.avant, 0);

/** A dashboard card: a heading, an optional figure or control on the right, then the chart. */
export function DemoCard({
  title,
  sub,
  aside,
  className,
  children,
}: {
  title: string;
  sub?: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0 rounded-xl bg-card p-4 sm:p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] font-medium">{title}</p>
          {sub && <p className="mt-0.5 text-[12.5px] text-muted-foreground">{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** A big figure for the right of a card heading. */
function Figure({ value, note }: { value: string; note?: string }) {
  return (
    <div className="text-right">
      <p className="text-[20px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{value}</p>
      {note && <p className="mt-1 font-mono text-[11px] text-muted-foreground">{note}</p>}
    </div>
  );
}

/** A live demo of one chart item, with the catalogue's sample data. */
export function ChartDemo({ slug, size = "full" }: { slug: string; size?: DemoSize }) {
  const card = size === "card";
  switch (slug) {
    case "chart-area":
      return (
        <DemoCard
          title="Visites"
          sub="Novembre 2026, comparé à octobre"
          aside={
            <Figure
              value={formatValue(VISITS_NOW)}
              note={`${VISITS_NOW >= VISITS_BEFORE ? "+" : "−"}${formatPercent(Math.abs(VISITS_NOW / VISITS_BEFORE - 1))}`}
            />
          }
        >
          <AreaChart
            label="Visites par jour en novembre 2026, comparées à octobre"
            data={DAILY_VISITS}
            x="jour"
            xLabel="Jour"
            series={[
              { key: "visites", label: "Novembre" },
              {
                key: "avant",
                label: "Octobre",
                dashed: true,
                color: "color-mix(in srgb, var(--foreground) 38%, transparent)",
              },
            ]}
            height={card ? 200 : 260}
          />
        </DemoCard>
      );
    case "chart-line":
      return (
        <DemoCard title="Temps de réponse" sub="Médiane et 95e centile, par semaine">
          <LineChart
            label="Temps de réponse par semaine"
            data={LATENCY}
            x="semaine"
            xLabel="Semaine"
            series={[
              { key: "p50", label: "Médiane" },
              { key: "p95", label: "95e centile" },
            ]}
            format={{ suffix: " ms" }}
            reference={{ value: 300, label: "Objectif 300 ms" }}
            height={card ? 200 : 260}
          />
        </DemoCard>
      );
    case "chart-bar":
      return (
        <div className="@container">
          <div className={cn("grid gap-3", !card && "@3xl:grid-cols-2")}>
            <DemoCard title="Inscriptions par canal" sub="Empilées, 2026">
              <BarChart
                label="Inscriptions par canal et par mois en 2026"
                data={SIGNUPS_BY_CHANNEL}
                x="mois"
                xLabel="Mois"
                stacked
                series={[
                  { key: "direct", label: "Direct" },
                  { key: "recherche", label: "Recherche" },
                  { key: "partenaires", label: "Partenaires" },
                ]}
                height={card ? 200 : 240}
              />
            </DemoCard>
            {!card && (
              <DemoCard title="Revenus et coûts" sub="Groupées, second semestre">
                <BarChart
                  label="Revenus et coûts par mois, second semestre 2026"
                  data={MONTHLY_REVENUE.slice(6)}
                  x="mois"
                  xLabel="Mois"
                  format={EUR}
                  series={[
                    { key: "revenus", label: "Revenus" },
                    {
                      key: "couts",
                      label: "Coûts",
                      color: "color-mix(in srgb, var(--foreground) 30%, transparent)",
                    },
                  ]}
                  height={240}
                />
              </DemoCard>
            )}
          </div>
        </div>
      );
    case "bar-list":
      return (
        <div className="@container">
          <div className={cn("grid gap-3", !card && "@3xl:grid-cols-2")}>
            <DemoCard title="Pages les plus vues" sub="30 derniers jours">
              <BarList label="Pages les plus vues, 30 derniers jours" items={TOP_PAGES} headings={["Page", "Visites"]} limit={card ? 5 : undefined} />
            </DemoCard>
            {!card && (
              <DemoCard title="Pays" sub="Part des visiteurs">
                <BarList label="Visiteurs par pays" items={TOP_COUNTRIES} headings={["Pays", "Visiteurs"]} share color="var(--brand-2)" />
              </DemoCard>
            )}
          </div>
        </div>
      );
    case "kpi-tile":
      return (
        <div className="@container">
          <KpiRow compact={card} />
        </div>
      );
    case "sparkline":
      return <SparklineTable />;
    case "chart-donut":
      return (
        <DemoCard title="Visites par canal" sub="30 derniers jours">
          <DonutChart label="Visites par canal, 30 derniers jours" data={card ? CHANNELS.slice(0, 4) : CHANNELS} size={card ? 168 : 220} />
        </DemoCard>
      );
    case "chart-radial":
      return (
        <DemoCard title="Objectifs du trimestre" sub="Part de la cible atteinte">
          <RadialChart label="Objectifs du trimestre, en part de la cible" data={GOALS} max={100} format={{ suffix: " %" }} size={card ? 168 : 220} />
        </DemoCard>
      );
    case "chart-radar":
      return (
        <DemoCard title="Compétences" sub="L'équipe face au profil visé, sur 5">
          <RadarChart
            label="Compétences de l'équipe face au profil visé"
            data={SKILLS}
            x="competence"
            xLabel="Compétence"
            max={5}
            series={[
              { key: "equipe", label: "Équipe" },
              {
                key: "cible",
                label: "Profil visé",
                color: "color-mix(in srgb, var(--foreground) 45%, transparent)",
              },
            ]}
            height={card ? 260 : 320}
          />
        </DemoCard>
      );
    case "progress-ring":
      return <RingsDemo />;
    case "gauge":
      return (
        <DemoCard title="Santé du compte" sub="Score sur 100">
          <Gauge label="Santé du compte" value={72} bands={HEALTH} size={card ? 220 : 260} />
        </DemoCard>
      );
    case "heatmap":
      return (
        <DemoCard title="Activité" sub="Publications par jour, sur un an">
          <Heatmap
            label="Publications par jour, de décembre 2025 à novembre 2026"
            data={ACTIVITY}
            valueLabel={(v) => (v > 1 ? `${v} publications` : v === 1 ? "1 publication" : "aucune publication")}
          />
        </DemoCard>
      );
    case "sankey":
      return (
        <DemoCard title="Du visiteur au client" sub="Inscriptions de novembre, par canal">
          <Sankey label="Parcours des inscrits de novembre, du canal au résultat" nodes={JOURNEY.nodes} links={JOURNEY.links} height={card ? 280 : 340} />
        </DemoCard>
      );
    case "risk-matrix":
      return (
        <DemoCard title="Registre des risques" sub={`${RISKS.length} risques, notés sur 5 × 5`}>
          <RiskMatrix risks={RISKS} />
        </DemoCard>
      );
    default:
      return null;
  }
}

export function KpiRow({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-3", compact ? "@md:grid-cols-2" : "@md:grid-cols-2 @4xl:grid-cols-4")}>
      <KpiTile label="Revenus" value={48_250} previous={42_890} format={EUR} trend={trendTo(48_250, 3)} />
      <KpiTile label="Visiteurs uniques" value={18_430} previous={16_920} trend={trendTo(18_430, 9, 0.12)} />
      {!compact && <KpiTile label="Taux de conversion" value={3.42} previous={3.61} format={{ suffix: " %", decimals: 2 }} trend={trendTo(342, 4, -0.06)} />}
      {!compact && (
        <KpiTile
          label="Délai de réponse"
          value={1.8}
          previous={2.4}
          invert
          format={{ suffix: " h", decimals: 1 }}
          trend={trendTo(18, 6, -0.3)}
          hint="vs octobre"
        />
      )}
    </div>
  );
}

const HEALTH = [
  { to: 50, label: "Fragile" },
  { to: 80, label: "Correct" },
  { to: 100, label: "Excellent" },
];

function RingsDemo() {
  const rings = [
    { label: "Profil complété", value: 80, max: 100 },
    { label: "Leçons suivies", value: 12, max: 20, text: "12 leçons sur 20" },
    {
      label: "Stockage utilisé",
      value: 3.4,
      max: 10,
      text: "3,4 Go sur 10 Go",
    },
  ];
  return (
    <DemoCard title="Avancement" sub="Trois anneaux, trois mesures">
      <ul className="grid grid-cols-3 gap-3">
        {rings.map((r, i) => (
          <li key={r.label} className="flex flex-col items-center gap-2.5 text-center">
            <ProgressRing
              value={r.value}
              max={r.max}
              label={r.label}
              valueText={r.text}
              size={76}
              color={i === 1 ? "var(--brand-2)" : i === 2 ? "var(--brand-3)" : undefined}
            />
            <span className="text-[12.5px] leading-tight text-muted-foreground">{r.label}</span>
          </li>
        ))}
      </ul>
    </DemoCard>
  );
}

const SPARK_ROWS = [
  { name: "Abonnements", value: "1 284", values: trendTo(1284, 31) },
  { name: "Essais", value: "342", values: trendTo(342, 32, 0.4) },
  { name: "Résiliations", value: "27", values: trendTo(27, 33, -0.5) },
  { name: "Tickets ouverts", value: "64", values: trendTo(64, 34, 0.05) },
];

function SparklineTable() {
  return (
    <DemoCard title="Tendances" sub="12 dernières semaines">
      <table className="w-full text-[13px]">
        <thead className="sr-only">
          <tr>
            <th scope="col">Indicateur</th>
            <th scope="col">Tendance</th>
            <th scope="col">Valeur</th>
          </tr>
        </thead>
        <tbody>
          {SPARK_ROWS.map((row, i) => (
            <tr key={row.name} className="[&+&]:shadow-[inset_0_1px_0_var(--border)]">
              <th scope="row" className="py-2.5 text-left font-normal text-muted-foreground">
                {row.name}
              </th>
              <td className="py-2.5">
                <Sparkline
                  values={row.values}
                  className="ml-auto h-7 w-24 sm:w-32"
                  color={i === 2 ? "var(--brand-2)" : undefined}
                  label={`${row.name} : de ${row.values[0]} à ${row.values.at(-1)} en 12 semaines`}
                />
              </td>
              <td className="w-16 py-2.5 text-right font-mono tabular-nums">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DemoCard>
  );
}

/** The demo dashboard of the catalogue page: the charts composed as a product would use them. */
export function ChartDashboard() {
  return (
    <div className="@container" data-testid="chart-dashboard">
      <div className="grid gap-3">
        <KpiRow />
        <div className="grid gap-3 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <ChartDemo slug="chart-area" />
          <DemoCard title="Pages les plus vues" sub="30 derniers jours">
            <BarList label="Pages les plus vues, 30 derniers jours" items={TOP_PAGES} headings={["Page", "Visites"]} />
          </DemoCard>
        </div>
        <div className="grid gap-3 @2xl:grid-cols-2">
          <ChartDemo slug="chart-bar" size="card" />
          <ChartDemo slug="chart-donut" size="card" />
        </div>
        <ChartDemo slug="sankey" />
        <div className="grid gap-3 @2xl:grid-cols-2">
          <ChartDemo slug="gauge" size="card" />
          <ChartDemo slug="progress-ring" size="card" />
        </div>
        <ChartDemo slug="heatmap" />
      </div>
    </div>
  );
}
