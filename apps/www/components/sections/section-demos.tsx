"use client";

import { Bot, Box, BrainCog, CalendarFold, ChartLine, DatabaseZap, FileSignature, Film, Flag, Image as ImageIcon, Layers2, Map as MapIcon, Music, Shapes, Store, Type } from "lucide-react";
import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { USAGE_ICONS } from "@/components/site/usage-icons";
import type { SectionDemoData } from "@/lib/sections/demo-data";
import { searchCatalog } from "@/lib/sections/search";
import { ContactDialog, openContactDialog } from "@/registry/dahomey/ui/sections/contact-dialog";
import { CookieConsent, useConsent } from "@/registry/dahomey/ui/sections/cookie-consent";
import { FaqChat } from "@/registry/dahomey/ui/sections/faq-chat";
import { HeroPrompt } from "@/registry/dahomey/ui/sections/hero-prompt";
import { IntegrationsShowcase, type WheelItem } from "@/registry/dahomey/ui/sections/integrations-wheel";
import { FigureFilter, FigureGrowth, type FilterItem } from "@/registry/dahomey/ui/sections/journey-figures";
import { PricingEstimator } from "@/registry/dahomey/ui/sections/pricing-estimator";
import { RevenueCalculator, type Channel, type Lever } from "@/registry/dahomey/ui/sections/revenue-calculator";
import { BUTTON } from "@/registry/dahomey/ui/sections/section-ui";
import { StatusPage } from "@/registry/dahomey/ui/sections/status-page";
import { TimelinePinned } from "@/registry/dahomey/ui/sections/timeline-pinned";
import { VideoHero } from "@/registry/dahomey/ui/sections/video-hero";

/*
 * The live demos of the marketing sections. Their content is real: the house catalogue and
 * counts read on the server (lib/sections/demo-data.ts), the verdicts of the extraction
 * inventory, the house workflow, sourced public figures. Where a demo needs a price, it says it is
 * an example.
 */

/** Verdicts of the extraction inventory (dahomey-contexte, § 2 « Sections et blocs »). */
const INVENTORY: FilterItem[] = [
  { title: "Héros à invite", meta: "noté 5", score: "5" },
  { title: "Carte « prochain rendez-vous »", meta: "noté 3", reject: "Verre dépoli" },
  { title: "Roue d'intégrations", meta: "noté 5", score: "5" },
  { title: "Pile au défilement", meta: "Bloc tiers", reject: "Commons Clause" },
  { title: "Estimateur de tarif", meta: "noté 5", score: "5" },
  { title: "Héros v2 à dégradé", meta: "noté 4 → 3", reject: "Dégradé" },
  { title: "Calculateur de revenus", meta: "noté 4", score: "4" },
  { title: "Carrousel cylindrique", meta: "Bloc tiers", reject: "Licence" },
  { title: "FAQ en conversation", meta: "noté 4", score: "4" },
  { title: "Héros robot", meta: "noté 3", reject: "Contour lumineux" },
  { title: "Page d'état", meta: "noté 4", score: "4" },
  { title: "Bannière de cookies", meta: "noté 5", score: "5" },
];

/** How a piece enters the registry (parallel-common.md, « Quality bar »). */
const WORKFLOW = [
  { title: "Lire la source", body: "Le code d'origine, sa licence et ce qu'il dépend : rien d'AGPL, rien sans licence libre.", when: "Étape 1" },
  { title: "Noter", body: "4 ou 5 : repris. 3 : refait mieux. 1 ou 2 : écarté, raison écrite.", when: "Étape 2" },
  { title: "Retirer le client", body: "Textes, prix, marques et personnes du projet d'origine sortent du code.", when: "Étape 3" },
  { title: "Restyler", body: "Surfaces par teinte, rayons 6, 8 et 12, aucun dégradé, aucun halo.", when: "Étape 4" },
  { title: "Rendre et juger", body: "Sombre et clair, 1 280 et 390 px. Ce qui déçoit au rendu ne passe pas.", when: "Étape 5" },
];

const ROW_ICON: Record<string, ReactNode> = {
  "dh-blocs": <Layers2 />,
  "dh-animations": <Film />,
  "dh-agenda": <CalendarFold />,
  "dh-signature": <FileSignature />,
  "dh-ia": <BrainCog />,
  "dh-graphiques": <ChartLine />,
  "dh-donnees": <DatabaseZap />,
  "dh-sections": <Store />,
};
/** Universe of each house collection, for the wheel's categories. */
const ROW_UNIVERSE: Record<string, string> = {
  "dh-blocs": "blocs-ecrans",
  "dh-sections": "blocs-ecrans",
  "dh-animations": "animations",
  "dh-agenda": "composants",
  "dh-signature": "composants",
  "dh-ia": "composants",
  "dh-donnees": "composants",
  "dh-graphiques": "graphiques-cartes",
};
/** The site's other catalogues, by universe (their sidebar pages). */
const MORE: WheelItem[] = [
  { id: "cartes", label: "Cartes", category: "graphiques-cartes", icon: <MapIcon /> },
  { id: "isometriques", label: "Isométriques", category: "illustrations-avatars", icon: <Shapes /> },
  { id: "bots", label: "Bots", category: "illustrations-avatars", icon: <Bot /> },
  { id: "illustrations", label: "Illustrations", category: "illustrations-avatars", icon: <ImageIcon /> },
  { id: "objets-3d", label: "Objets 3D", category: "illustrations-avatars", icon: <Box /> },
  { id: "drapeaux", label: "Drapeaux", category: "ressources", icon: <Flag /> },
  { id: "sons", label: "Sons", category: "ressources", icon: <Music /> },
  { id: "typo", label: "Typographie", category: "ressources", icon: <Type /> },
];

const CHANNELS: Channel[] = [
  { id: "meta", label: "Facebook et Instagram", costPerVisitor: 1.2, visitorToLead: 8, rampMonths: 2, note: "Volume élevé, audience moins qualifiée en B2B." },
  { id: "google", label: "Google Ads", costPerVisitor: 2.8, visitorToLead: 12, rampMonths: 1, note: "Intention d'achat forte, clic plus cher." },
  { id: "linkedin", label: "LinkedIn Ads", costPerVisitor: 5.5, visitorToLead: 10, rampMonths: 2, note: "Le mieux ciblé pour les professions libérales, le plus cher." },
  { id: "email", label: "E-mailing à froid", costPerVisitor: 0.4, visitorToLead: 5, rampMonths: 1, note: "Peu cher, rendement faible, à manier avec soin (RGPD)." },
];
const LEVERS: Lever[] = [
  { id: "landing", label: "Page de vente dédiée", detail: "+25 % de visiteurs qui laissent leurs coordonnées", effects: { visitorToLead: 1.25 } },
  { id: "follow", label: "Relances automatiques", detail: "+30 % de prospects qui signent", effects: { leadToClient: 1.3 } },
  { id: "trial", label: "Essai gratuit de 14 jours", detail: "+40 % de signatures, −10 % sur le prix moyen", effects: { leadToClient: 1.4, price: 0.9 } },
  { id: "referral", label: "Parrainage", detail: "+20 % d'adoption dans votre réseau", effects: { adoption: 1.2 } },
];

function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;
}

function CookieDemo() {
  const categories = [
    { id: "analytics", title: "Mesure d'audience", description: "Compterait les visites et les pages vues pour améliorer le site." },
    { id: "marketing", title: "Marketing", description: "Mesurerait les campagnes et adapterait les offres sur d'autres sites." },
  ];
  const consent = useConsent({ name: "dh_consent_demo", categories: categories.map((c) => c.id) });
  return (
    <Stage className="relative min-h-[440px] overflow-hidden sm:min-h-[340px]">
      <div className="grid max-w-[460px] gap-3">
        <p className="text-[14px] text-muted-foreground">Ce cadre joue le rôle d&apos;une page. Le choix est gardé dans un cookie de démonstration, <code className="font-mono text-[12.5px]">dh_consent_demo</code>.</p>
        <p className="font-mono text-[12.5px]" data-testid="consent-state">
          {!consent.ready ? "…" : consent.record ? `Mesure d'audience : ${consent.has("analytics") ? "oui" : "non"} · Marketing : ${consent.has("marketing") ? "oui" : "non"}` : "Aucun choix pour l'instant"}
        </p>
        <div className="flex flex-wrap gap-2">
          <a href="#cookie-settings" className={cn(BUTTON.base, BUTTON.quiet, "h-9 text-[13px]")}>
            Ouvrir les préférences
          </a>
          <button type="button" onClick={consent.reset} className={cn(BUTTON.base, BUTTON.quiet, "h-9 text-[13px]")}>
            Oublier mon choix
          </button>
        </div>
      </div>
      <CookieConsent name="dh_consent_demo" categories={categories} position="contained" />
    </Stage>
  );
}

function ContactDemo() {
  const [sent, setSent] = useState(0);
  return (
    <Stage className="grid min-h-[260px] place-items-center">
      <div className="grid justify-items-center gap-3 text-center">
        <p className="max-w-[420px] text-[14px] text-muted-foreground">Un lien vers #contact, ou le bouton ci-dessous, ouvre la fenêtre. Démonstration : rien n&apos;est envoyé.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={openContactDialog} className={cn(BUTTON.base, BUTTON.primary)}>
            Nous écrire
          </button>
          <a href="#contact" className={cn(BUTTON.base, BUTTON.quiet)}>
            Lien #contact
          </a>
        </div>
        {sent ? <p className="font-mono text-[12px] text-muted-foreground">{sent} message{sent > 1 ? "s" : ""} validé{sent > 1 ? "s" : ""} dans cette démo</p> : null}
      </div>
      <ContactDialog
        consent="Démonstration : le formulaire est vérifié, mais rien ne quitte votre navigateur."
        onSubmit={async () => {
          await new Promise((r) => setTimeout(r, 900));
          setSent((n) => n + 1);
        }}
      />
    </Stage>
  );
}

export function SectionDemo({ slug, data, size = "full" }: { slug: string; data: SectionDemoData; size?: "full" | "card" }) {
  switch (slug) {
    case "hero-prompt":
      return (
        <Stage className="grid justify-items-center gap-6 py-10 sm:py-14">
          <h3 className="max-w-[640px] text-center text-[30px] text-balance leading-[1.05] font-light tracking-[-0.04em] sm:text-[40px]">De quoi votre interface a-t-elle besoin ?</h3>
          <HeroPrompt
            label="Décrivez l'écran ou le composant que vous cherchez"
            placeholder="Décrivez l'écran ou le composant que vous cherchez…"
            examples={["Un tableau de bord avec graphiques", "Une page de tarifs", "Signer un document"]}
            withSite={false}
            submitLabel="Chercher"
            stages={["Lecture de la demande", `Recherche parmi ${data.catalog.length} éléments`, "Classement"]}
            previewTitle="Dans le registre Dahomey"
            onPreview={async ({ brief }, signal) => {
              await new Promise((r, j) => {
                const t = setTimeout(r, 2600);
                signal.addEventListener("abort", () => (clearTimeout(t), j(new Error("aborted"))));
              });
              return searchCatalog(data.catalog, brief);
            }}
            renderPreview={(found) =>
              found.length ? (
                <ol className="grid gap-x-6 sm:grid-cols-2">
                  {found.map((item, i) => (
                    <li key={item.href} className="flex gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] py-3">
                      <span className="w-5 shrink-0 pt-px font-mono text-[11px] text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <div className="min-w-0">
                        <a href={item.href} className="text-[14px] font-semibold hover:underline">
                          {item.title}
                        </a>
                        <p className="text-[12px] text-muted-foreground">{item.collection}</p>
                        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{item.lead}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-[15px]">Aucun élément ne correspond. Essayez d&apos;autres mots : « formulaire », « graphique », « calendrier ».</p>
              )
            }
            email={{
              cta: "Recevoir cette sélection",
              title: "Où envoyer la sélection ?",
              body: "Démonstration : l'adresse est vérifiée, aucun e-mail n'est envoyé.",
              submit: "Envoyer",
              doneTitle: "C'est noté.",
              doneBody: (email) => `Dans une vraie page, la sélection partirait vers ${email}.`,
            }}
          />
        </Stage>
      );
    case "video-hero":
      return (
        <Stage>
          <VideoHero src="/demo-media/video/ganvie-son.mp4" poster="/demo-media/video/ganvie-poster.webp" title="Ganvié, la cité lacustre du lac Nokoué" duration="0:13" captions={{ src: "/demo-media/video/ganvie.vtt" }} teaser={6} className={size === "card" ? "" : "mx-auto max-w-[860px]"} />
        </Stage>
      );
    case "journey-figures":
      return (
        <Stage className="grid gap-3 @container">
          <div className="grid gap-3 @4xl:grid-cols-2">
            <div className="min-h-[340px]">
              <FigureFilter index={0} items={INVENTORY} caption="Inventaire → registre" status="Tri" lanesLabel="Pièces inventoriées" checkLabel="Barème" countLabel="Retenues" goal={INVENTORY.filter((i) => !i.reject).length} />
            </div>
            <div className="min-h-[340px]">
              <FigureGrowth index={1} center="dh" caption="Arborescence du site" status="Réelle" stages={data.tree.map((t) => ({ label: t.label, nodes: t.nodes.map((label) => ({ label })) }))} />
            </div>
          </div>
        </Stage>
      );
    case "timeline-pinned":
      return (
        <Stage className="py-10">
          <TimelinePinned steps={WORKFLOW} label="Comment une pièce entre dans le registre" />
        </Stage>
      );
    case "integrations-wheel": {
      const counts = new Map(data.universes.map((u) => [u.id, u.count]));
      const items: WheelItem[] = [
        ...data.houseRows.map((r) => {
          const Icon = USAGE_ICONS[r.icon];
          return { id: r.id, label: r.label, category: ROW_UNIVERSE[r.id] ?? "composants", icon: ROW_ICON[r.id] ?? (Icon ? <Icon /> : <Box />) };
        }),
        ...MORE,
      ];
      return (
        <Stage>
          <IntegrationsShowcase
            title="Les collections de Dahomey"
            center={<span aria-hidden="true" className="block size-[30%] rotate-45 bg-current" />}
            items={items}
            categories={data.universes
              .filter((u) => items.some((i) => i.category === u.id))
              .map((u) => ({ id: u.id, label: u.label, meta: `${(counts.get(u.id) ?? 0).toLocaleString("fr-FR")} éléments`, line: items.filter((i) => i.category === u.id).map((i) => i.label).join(", ") }))}
          />
        </Stage>
      );
    }
    case "pricing-estimator":
      return (
        <Stage>
          <p className="mb-3 font-mono text-[11.5px] text-muted-foreground">Tarifs d&apos;exemple : remplacez-les par les vôtres. Comparaison : chiffres publics sourcés, modifiables.</p>
          <PricingEstimator
            title="Combien d'agents pour votre marché ?"
            config={{ unit: { singular: "agent", plural: "agents" }, capacityPerMonth: 600, monthly: 290, annual: 2900, currency: "USD" }}
            market={{ noun: "prospects", label: "Votre marché", hint: "Les entreprises ou personnes qui correspondent à votre offre." }}
            comparison={{
              title: "Avec une équipe humaine",
              capacityLabel: "Nouveaux prospects par personne et par mois",
              costLabel: "Coût chargé par personne et par mois",
              capacityPerMonth: 400,
              monthlyCost: 8000,
              sources: [
                { label: "The Bridge Group 2025", href: "https://www.bridgegroupinc.com/research/2025-sdr-models-metrics-report-the-bridge-group" },
                { label: "BLS ECEC", href: "https://www.bls.gov/news.release/ecec.nr0.htm" },
              ],
            }}
          />
        </Stage>
      );
    case "revenue-calculator":
      return (
        <Stage>
          <p className="mb-3 font-mono text-[11.5px] text-muted-foreground">Hypothèses de départ basses et toutes réglables : coût par visiteur, conversion et montée en régime de chaque canal.</p>
          <RevenueCalculator
            channels={CHANNELS}
            levers={LEVERS}
            offer="Un abonnement mensuel à votre service."
            initial={{ network: 300, price: 49, adoption: 15, churn: 3, acquisition: true, channels: [{ id: "linkedin", budget: 500 }], leadToClient: 15, levers: [] }}
          />
        </Stage>
      );
    case "faq-chat":
      return (
        <Stage className="grid place-items-center">
          <FaqChat
            className="h-[560px] w-full max-w-[560px]"
            name="Assistant Dahomey"
            items={[
              { question: "Qu'est-ce que Dahomey Design ?", answer: `Un registre shadcn de ${data.total.toLocaleString("fr-FR")} éléments installables, avec son site de documentation.` },
              { question: "Comment installer un élément ?", answer: "Avec la CLI shadcn : pnpm dlx shadcn@latest add @dahomey/nom-de-l-element, une fois le registre déclaré dans components.json." },
              { question: "Est-ce gratuit ?", answer: "Oui. Le code est sous licence MIT, et le code repris d'autres bibliothèques garde sa licence d'origine, listée dans THIRD_PARTY.md." },
              { question: "Combien de thèmes ?", answer: `${data.themes} thèmes, chacun en clair et en sombre. Tout suit la couleur primaire et les deux couleurs de marque.` },
              { question: "Dans quelles langues ?", answer: `Le site existe en ${data.locales} langues ; le français est la langue par défaut.` },
              { question: "Les animations sont-elles accessibles ?", answer: "Oui : chaque animation respecte « réduire les animations » et montre alors son état final." },
            ]}
            contact={{ label: "Une autre question ? Écrivez-nous", href: "#contact" }}
          />
        </Stage>
      );
    case "contact-dialog":
      return <ContactDemo />;
    case "cookie-consent":
      return <CookieDemo />;
    case "status-page":
      return (
        <Stage className="sm:p-8">
          <StatusPage
            groups={[
              { id: "site", title: "Site", lead: "Les pages que vous lisez, servies par ce même serveur." },
              { id: "registre", title: "Registre et recherche", lead: "Ce que la CLI shadcn et la recherche interrogent." },
            ]}
            targets={[
              { id: "home", name: "Accueil", description: "La page d'accueil.", url: "/", group: "site" },
              { id: "docs", name: "Documentation", description: "Le guide d'installation.", url: "/docs", group: "site" },
              { id: "theme", name: "Thème", description: "Un thème au format shadcn.", url: "/r/theme?preset=laterite", group: "registre" },
              { id: "search", name: "Recherche", description: "La recherche ⌘K.", url: "/api/search?query=bouton", group: "registre" },
            ]}
          />
          <p className="mt-6 font-mono text-[11.5px] text-muted-foreground">Relevés faits par votre navigateur, à l&apos;ouverture puis chaque minute. Aucun historique n&apos;est enregistré : les jours passés restent gris.</p>
        </Stage>
      );
    default:
      return null;
  }
}
