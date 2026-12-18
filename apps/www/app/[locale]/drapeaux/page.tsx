import type { Metadata } from "next";
import { FlagCatalogue } from "@/components/flags/flag-catalogue";
import { readFlagSummary } from "@/lib/flags/server";

const nf = new Intl.NumberFormat("fr-FR");

export function generateMetadata(): Metadata {
  const summary = readFlagSummary();
  return {
    title: "Drapeaux",
    description: summary
      ? `${nf.format(summary.total)} drapeaux : les ${summary.iso} pays et territoires ISO 3166-1, des régions et États, des organisations internationales, des peuples, des fiertés et les pavillons maritimes. En 4:3, carré, cercle, arrondi ou ondulé.`
      : "Les drapeaux de Dahomey Design.",
  };
}

export default function DrapeauxPage() {
  const summary = readFlagSummary();
  return (
    <main className="mx-auto max-w-[1400px] px-1 pt-9 pb-10 sm:px-3.5">
      <p className="mb-3.5 text-xs text-[var(--faint)]">Ressources</p>
      <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">Drapeaux</h1>
      {summary ? (
        <>
          <p className="mt-3 max-w-[680px] text-base text-muted-foreground">
            {nf.format(summary.total)} drapeaux : les {summary.iso} pays et territoires de la norme ISO 3166-1, des régions et
            États, des organisations internationales, des peuples, des fiertés et les pavillons de signalisation maritime.
            Cherche par nom, en français ou en anglais, ou par code ISO, et choisis la forme : elle s&apos;applique à tous.
          </p>
          <FlagCatalogue version={summary.v} total={summary.total} kinds={summary.kinds} continents={summary.continents} regions={summary.regions} />
          <p className="mt-10 text-xs text-muted-foreground" data-testid="flag-credits">
            Dessins issus de{" "}
            {summary.sources
              .filter((s) => s.flags > 0)
              .map((s, i, all) => (
                <span key={s.id}>
                  {i > 0 && (i === all.length - 1 ? " et " : ", ")}
                  {s.id === "dahomey" ? (
                    "Dahomey Design"
                  ) : (
                    <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
                      {s.name}
                    </a>
                  )}{" "}
                  ({nf.format(s.flags)}, {s.id === "commons" ? "domaine public" : `licence ${s.license}`})
                </span>
              ))}
            . Codes et régions : norme M49 des Nations unies.
          </p>
        </>
      ) : (
        <p className="mt-3 text-base text-muted-foreground">Les drapeaux ne sont pas encore générés (node scripts/flags/build.mjs).</p>
      )}
    </main>
  );
}
