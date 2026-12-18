import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { DataDemo } from "@/components/data/data-demos";
import { DataShell } from "@/components/data/data-shell";
import { DATA_ITEMS, DATA_SECTIONS, dataHref } from "@/lib/data/items";

export const metadata: Metadata = {
  title: "Données et clavier",
  description:
    "Tableau de données virtualisé, filtres en pastilles et constructeur ET/OU, import CSV, palette de commandes ⌘K, saisie à jetons et semi-automatique : des composants React au clavier pour tes applications.",
};

/** The section demos: the pieces the live app does not already show at full size. */
const SHOWCASE: Record<string, { slugs: string[]; grid?: boolean }> = {
  tableaux: { slugs: ["property-list", "record-tabs"], grid: true },
  filtres: { slugs: ["filter-builder"] },
  import: { slugs: ["csv-import"] },
  clavier: { slugs: ["token-input", "autocomplete"], grid: true },
};

export default function DonneesPage() {
  return (
    <DataShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Données</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Données et clavier</h1>
        <p className="mt-2 text-muted-foreground">
          {DATA_ITEMS.length} composants pour les écrans de données : le tableau, ses filtres, l&apos;import CSV et tout ce qui se pilote au clavier. Dix mille lignes qui défilent sans
          à-coup, une palette ⌘K, des raccourcis partout.
        </p>
      </header>

      <section id="demo" aria-labelledby="demo-title" className="mt-8 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="demo-title" className="text-lg font-semibold tracking-[-0.02em]">
              L&apos;application
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Un CRM de 10 000 contacts. Clique dans le cadre puis essaie ⌘K, F pour filtrer, les flèches et Espace dans le tableau, ? pour les raccourcis.
            </p>
          </div>
          <Link href={dataHref("data-table")} className="shrink-0 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Le tableau
          </Link>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4">
          <DataDemo slug="crm" />
        </div>
      </section>

      {DATA_SECTIONS.map((s) => {
        const items = DATA_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <div className={show.grid ? "mt-3 grid items-start gap-3 lg:grid-cols-2" : "mt-3 grid gap-3"}>
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-2 sm:p-3">
                  <DataDemo slug={slug} size="card" />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={dataHref(i.slug)}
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
    </DataShell>
  );
}
