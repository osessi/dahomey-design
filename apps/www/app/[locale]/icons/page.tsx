import type { Metadata } from "next";
import { IconBrowser } from "@/components/icons/icon-browser";
import { readIconSummary } from "@/lib/icons/server";

const nf = new Intl.NumberFormat("fr-FR");

export function generateMetadata(): Metadata {
  const summary = readIconSummary();
  return {
    title: "Icônes",
    description: summary
      ? `${nf.format(summary.total)} icônes libres de ${summary.sets.length} jeux, redessinées sur une grille de 24 px : contour, plein ou duotone, graisse, coins, trait, couleur ou dégradé.`
      : "La bibliothèque d'icônes de Dahomey Design.",
  };
}

export default function IconsPage() {
  const summary = readIconSummary();
  const title = (
    <>
      <p className="mb-3.5 text-xs text-[var(--faint)]">Ressources</p>
      <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">Icônes</h1>
    </>
  );
  if (!summary) {
    return (
      <main className="mx-auto max-w-[1400px] px-1 pt-9 pb-10 sm:px-3.5">
        {title}
        <p className="mt-3 text-base text-muted-foreground">Les icônes ne sont pas encore générées (node scripts/icons/build.mjs).</p>
      </main>
    );
  }
  return (
    <IconBrowser version={summary.v} total={summary.total} sets={summary.sets} categories={summary.categories}>
      {title}
      <p className="mt-3 max-w-[680px] text-base text-muted-foreground">
        {nf.format(summary.total)} icônes libres, issues de {summary.sets.length} jeux open source et redessinées sur une même grille
        de 24 px. Choisis un style dans le dock : il s&apos;applique à toutes, et se copie en SVG, en React ou s&apos;installe comme
        composant.
      </p>
    </IconBrowser>
  );
}
