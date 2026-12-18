import type { Metadata } from "next";
import { LogoCatalogue } from "@/components/logos/logo-catalogue";
import { readLogoSummary } from "@/lib/logos/server";

const nf = new Intl.NumberFormat("fr-FR");

export function generateMetadata(): Metadata {
  const summary = readLogoSummary();
  return {
    title: "Logos",
    description: summary
      ? `${nf.format(summary.total)} logos de marques dans leurs couleurs officielles, versions claire et sombre, symbole et logotype : SVG, React ou ligne de commande.`
      : "Les logos de marques de Dahomey Design.",
  };
}

export default function LogosPage() {
  const summary = readLogoSummary();
  return (
    <main className="mx-auto max-w-[1400px] px-1 pt-9 pb-10 sm:px-3.5">
      <p className="mb-3.5 text-xs text-[var(--faint)]">Ressources</p>
      <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">Logos</h1>
      {summary ? (
        <>
          <p className="mt-3 max-w-[680px] text-base text-muted-foreground">
            {nf.format(summary.total)} logos de marques dans leurs couleurs officielles, avec leurs versions pour fond clair et
            sombre et leur logotype quand il existe. Chaque marque appartient à son propriétaire : la source et les règles
            d&apos;usage sont indiquées pour chacune.
          </p>
          <LogoCatalogue version={summary.v} total={summary.total} categories={summary.categories} />
          <p className="mt-10 text-xs text-muted-foreground" data-testid="logo-credits">
            Fichiers issus de{" "}
            {summary.sources.map((s, i) => (
              <span key={s.id}>
                {i > 0 && (i === summary.sources.length - 1 ? " et " : ", ")}
                <a href={s.repo} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
                  {s.name}
                </a>{" "}
                ({nf.format(s.count)}, licence {s.license})
              </span>
            ))}
            , nettoyés et vérifiés. Les noms et logos sont des marques de leurs propriétaires.
          </p>
        </>
      ) : (
        <p className="mt-3 text-base text-muted-foreground">Les logos ne sont pas encore générés (node scripts/logos/build.mjs).</p>
      )}
    </main>
  );
}
