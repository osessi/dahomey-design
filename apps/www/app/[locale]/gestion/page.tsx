import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { GestionShell } from "@/components/work/gestion-shell";
import { WorkDemo } from "@/components/work/work-demos";
import { WORK_ITEMS, WORK_SECTIONS, workHref } from "@/lib/work/items";

export const metadata: Metadata = {
  title: "Kanban et finance",
  description:
    "Kanban glisser-déposer, liste de tickets, éditeur de facture, facture en PDF, opérations bancaires, carte de paiement, saisie de montant et montant animé : des composants React exacts au centime.",
};

/** The section demos, in the order the page shows them. */
const SHOWCASE: Record<string, { slugs: string[]; grid?: boolean; hint: string }> = {
  projets: { slugs: ["kanban", "issue-list"], hint: "Glisse une carte vers « Relecture » sans responsable, ou une quatrième dans « En cours » : la colonne dit pourquoi elle refuse." },
  factures: { slugs: ["invoice-editor"], hint: "Change une quantité, la devise ou le mode de TVA : les totaux suivent, au centime. Puis télécharge le PDF." },
  paiements: { slugs: ["transactions-table", "payment-card"], hint: "Coche des opérations pour les classer ou les exporter en CSV ; saisis une carte de test pour la voir se retourner." },
  montants: { slugs: ["currency-input", "amount"], hint: "Les montants sont des entiers de centimes ou de francs : jamais d'arrondi flottant." },
};

export default function GestionPage() {
  return (
    <GestionShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Kanban et finance</h1>
        <p className="mt-2 text-muted-foreground">
          {WORK_ITEMS.length} composants pour suivre le travail et l&apos;argent : un kanban et une liste de tickets, une facture éditable et son PDF, les opérations d&apos;un compte,
          une carte de paiement, la saisie et l&apos;affichage des montants.
        </p>
      </header>

      {WORK_SECTIONS.map((s) => {
        const items = WORK_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24 first-of-type:mt-8">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">{show.hint}</p>
            <div className={show.grid ? "mt-3 grid gap-3 xl:grid-cols-2" : "mt-3 grid gap-3"}>
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid={`work-demo-${slug}`}>
                  <WorkDemo slug={slug} size={show.grid ? "card" : "full"} />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={workHref(i.slug)}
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
    </GestionShell>
  );
}
