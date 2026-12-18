import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { RefinedDemo } from "@/components/refined/refined-demos";
import { VitrineShell } from "@/components/refined/vitrine-shell";
import { REFINED_ITEMS, REFINED_SECTIONS, refinedHref } from "@/lib/refined/items";
import { SCREEN_SHOWCASE } from "@/lib/refined/items-screens";

export const metadata: Metadata = {
  title: "Vitrine et navigation",
  description:
    "Méga-menu à cartes, menu à bandes, retour en haut, bannières d'annonce et d'essai, bandeau d'assistance, héros au robot 3D, corvées remplacées, appel final à étapes, sceaux, orbite, carte en direct, glyphe de page, étapes et maquettes produit animées.",
};

/** The section demos, in the order the page shows them. */
const SHOWCASE: Record<string, { slugs: string[]; hint: string }> = {
  navigation: { slugs: ["mega-menu", "flowing-menu"], hint: "Survole « Solutions » puis une bande du menu : elle entre par le bord que traverse ton pointeur." },
  annonces: { slugs: ["banner", "impersonation-banner"], hint: "La bannière d'essai compte les jours et change de ton la dernière semaine ; le bandeau d'assistance attend la fin de la sortie." },
  sections: { slugs: ["hero-3d", "pain-points", "cta-stages"], hint: "Change l'état du robot, survole une corvée, regarde le parcours s'allumer : tout s'arrête hors de l'écran." },
  affichage: { slugs: ["live-card", "step-list"], hint: "La carte se met en pause sous le pointeur et par son bouton ; les étapes se retournent au survol et au clavier." },
  maquettes: { slugs: ["mockup-pipeline", "mockup-invoice"], hint: "Des écrans qui jouent seuls, à l'échelle de leur conteneur, données en props." },
  ...SCREEN_SHOWCASE,
  effets: { slugs: ["text-hover-outline", "cursor-mask-reveal"], hint: "Passe le pointeur sur le mot, puis dans le cadre : une lentille ouvre sur la couche cachée ; le bouton révèle tout." },
  abonnement: { slugs: ["plan-picker", "credit-packs"], hint: "Change la période et les sièges : le récapitulatif suit. Les recharges disent leur prix aux cent et leur économie." },
  ecrans: { slugs: ["trace-player", "workflow-builder", "file-manager", "org-chart"], hint: "Des écrans d'application complets, données en props : fais glisser la tête de lecture, flèches dans l'arbre et la grille, Entrée pour ouvrir une carte." },
  outils: { slugs: ["gantt", "usage-caps"], hint: "Glisse une barre ou étire-la par un bout ; change un plafond : la projection et le statut suivent." },
};

export default function VitrinePage() {
  return (
    <VitrineShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Blocs et écrans</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Vitrine et navigation</h1>
        <p className="mt-2 text-muted-foreground">
          {REFINED_ITEMS.length} pièces de site et d&apos;app refaites avec soin : des menus, des bannières, des sections de page, des repères et des maquettes produit qui
          jouent seules. Filets fins, lignes de contrôle, aux couleurs de ton thème.
        </p>
      </header>

      {REFINED_SECTIONS.map((s) => {
        const items = REFINED_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id] ?? { slugs: [], hint: "" };
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24 first-of-type:mt-8">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">{show.hint}</p>
            <div className="mt-3 grid gap-3">
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-2 sm:p-3" data-testid={`refined-demo-${slug}`}>
                  <RefinedDemo slug={slug} />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={refinedHref(i.slug)}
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
    </VitrineShell>
  );
}
