import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ChartDashboard, ChartDemo } from "@/components/charts/chart-demos";
import { ChartShell } from "@/components/charts/chart-shell";
import { CHART_ITEMS, CHART_SECTIONS, chartHref } from "@/lib/charts/items";

export const metadata: Metadata = {
  title: "Graphiques et indicateurs",
  description:
    "Aires, courbes, barres, anneaux, radar, jauge, heatmap, Sankey, tuiles KPI et matrice des risques : des graphiques React aux couleurs du thème, accessibles, animés avec retenue et formatés en français.",
};

/** One live demo per section, then the section's components. */
const SHOWCASE: Record<string, string[]> = {
  courbes: ["chart-line"],
  barres: ["bar-list"],
  circulaires: ["chart-radial", "chart-radar"],
  indicateurs: ["sparkline", "progress-ring"],
  avances: ["risk-matrix"],
};

export default function ChartsPage() {
  return (
    <ChartShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Données</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Graphiques et indicateurs</h1>
        <p className="mt-2 text-muted-foreground">
          {CHART_ITEMS.length} composants pour lire des données : courbes, barres, anneaux, indicateurs et vues avancées. Couleurs du thème, aplats sans
          dégradé, infobulle et clavier, nombres au format français, résumé et tableau pour les lecteurs d&apos;écran.
        </p>
      </header>

      <section id="tableau-de-bord" aria-labelledby="dashboard-title" className="mt-8 scroll-mt-24">
        <div className="mb-3">
          <h2 id="dashboard-title" className="text-lg font-semibold tracking-[-0.02em]">
            Un tableau de bord
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Les graphiques assemblés comme dans un produit. Survole un tracé, ou donne-lui le focus et parcours-le aux flèches.
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-2 sm:p-3">
          <ChartDashboard />
        </div>
      </section>

      {CHART_SECTIONS.map((s) => {
        const items = CHART_ITEMS.filter((i) => i.section === s.id);
        if (!items.length) return null;
        const demos = SHOWCASE[s.id].filter((slug) => items.some((i) => i.slug === slug));
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            {demos.length > 0 && (
              <div className="mt-3 @container">
                <div className={demos.length > 1 ? "grid gap-3 @2xl:grid-cols-2" : "grid gap-3"}>
                  {demos.map((slug) => (
                    <div key={slug} className="min-w-0">
                      <ChartDemo slug={slug} size="card" />
                    </div>
                  ))}
                </div>
              </div>
            )}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={chartHref(i.slug)}
                    className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                      {i.title}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.lead}</span>
                    <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </ChartShell>
  );
}
