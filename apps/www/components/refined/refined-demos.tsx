"use client";

import * as React from "react";
import {
  BellRing,
  BookOpen,
  Boxes,
  CalendarClock,
  ChartNoAxesCombined,
  Clock3,
  FileSignature,
  FileSpreadsheet,
  Files,
  GraduationCap,
  Handshake,
  Layers,
  LockKeyhole,
  Mail,
  MapPin,
  Receipt,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { HEIGHT_2, RefinedDemo2 } from "@/components/refined/refined-demos-2";
import { BackToTop } from "@/registry/dahomey/ui/refined/back-to-top";
import { Banner, TrialBanner } from "@/registry/dahomey/ui/refined/banner";
import { CtaStages } from "@/registry/dahomey/ui/refined/cta-stages";
import { FlowingMenu } from "@/registry/dahomey/ui/refined/flowing-menu";
import { Hero3D } from "@/registry/dahomey/ui/refined/hero-3d";
import { ImpersonationBanner } from "@/registry/dahomey/ui/refined/impersonation-banner";
import { LiveCard } from "@/registry/dahomey/ui/refined/live-card";
import { MegaMenu } from "@/registry/dahomey/ui/refined/mega-menu";
import { MockupInvoice } from "@/registry/dahomey/ui/refined/mockup-invoice";
import { MockupPipeline } from "@/registry/dahomey/ui/refined/mockup-pipeline";
import { MockupWorkflow } from "@/registry/dahomey/ui/refined/mockup-workflow";
import { OrbitShowcase } from "@/registry/dahomey/ui/refined/orbit-showcase";
import { PageGlyph, type GlyphHandle } from "@/registry/dahomey/ui/refined/page-glyph";
import { PainPoints } from "@/registry/dahomey/ui/refined/pain-points";
import { StepList } from "@/registry/dahomey/ui/refined/step-list";
import { TrustSeals } from "@/registry/dahomey/ui/refined/trust-seals";
import { KanbanIcon } from "@/registry/dahomey/ui/animated-icon/kanban";
import { CalendarCheckIcon } from "@/registry/dahomey/ui/animated-icon/calendar-check";
import { ChatTextIcon } from "@/registry/dahomey/ui/animated-icon/chat-text";
import { SCREEN_HEIGHT, ScreenDemo } from "@/components/refined/screen-demos";
import { SCREEN_ITEMS } from "@/lib/refined/items-screens";

const SCREEN_SLUGS = new Set(SCREEN_ITEMS.map((i) => i.slug));
import { LOT17_1_HEIGHT, Lot17Part1Demo } from "@/components/refined/refined-demos-lot17-1";
import { LOT17_1_ITEMS } from "@/lib/refined/items-lot17-1";

const LOT17_1_SLUGS = new Set(LOT17_1_ITEMS.map((i) => i.slug));
import { LOT17_3_HEIGHT, Lot17Part3Demo } from "@/components/refined/refined-demos-lot17-3";
import { LOT17_3_ITEMS } from "@/lib/refined/items-lot17-3";

const LOT17_3_SLUGS = new Set(LOT17_3_ITEMS.map((i) => i.slug));

const noop = () => () => {};
const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/** Room each demo takes before it mounts, so the page does not jump. */
const HEIGHT: Record<string, number> = {
  "mega-menu": 560,
  "flowing-menu": 460,
  "back-to-top": 380,
  banner: 260,
  "impersonation-banner": 200,
  "pain-points": 640,
  "hero-3d": 620,
  "cta-stages": 560,
  "trust-seals": 240,
  "orbit-showcase": 520,
  "live-card": 300,
  "page-glyph": 360,
  "step-list": 380,
  "mockup-pipeline": 440,
  "mockup-invoice": 470,
  "mockup-workflow": 450,
};

/** A live demo of one item of the showcase family. */
export function RefinedDemo({ slug }: { slug: string }) {
  const mounted = useMounted();
  if (!mounted) return <div aria-hidden="true" className="rounded-xl bg-surface-1" style={{ height: HEIGHT[slug] ?? SCREEN_HEIGHT[slug] ?? HEIGHT_2[slug] ?? LOT17_1_HEIGHT[slug] ?? LOT17_3_HEIGHT[slug] ?? 320 }} />;
  return <Demo slug={slug} />;
}

function Demo({ slug }: { slug: string }) {
  switch (slug) {
    case "mega-menu":
      return <MegaMenuDemo />;
    case "flowing-menu":
      return <FlowingMenuDemo />;
    case "back-to-top":
      return <BackToTopDemo />;
    case "banner":
      return <BannerDemo />;
    case "impersonation-banner":
      return <ImpersonationDemo />;
    case "pain-points":
      return <PainPointsDemo />;
    case "hero-3d":
      return <Hero3DDemo />;
    case "cta-stages":
      return <CtaStagesDemo />;
    case "trust-seals":
      return <TrustSealsDemo />;
    case "orbit-showcase":
      return <OrbitDemo />;
    case "live-card":
      return <LiveCardDemo />;
    case "page-glyph":
      return <PageGlyphDemo />;
    case "step-list":
      return <StepListDemo />;
    case "mockup-pipeline":
      return <PipelineDemo />;
    case "mockup-invoice":
      return <InvoiceDemo />;
    case "mockup-workflow":
      return <WorkflowDemo />;
    default:
      if (SCREEN_SLUGS.has(slug)) return <ScreenDemo slug={slug} />;
      if (LOT17_1_SLUGS.has(slug)) return <Lot17Part1Demo slug={slug} />;
      if (LOT17_3_SLUGS.has(slug)) return <Lot17Part3Demo slug={slug} />;
      return <RefinedDemo2 slug={slug} />;
  }
}

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;

/* ------------------------------------------------------------ navigation */

function MegaMenuDemo() {
  return (
    <Stage className="min-h-[940px] px-3 pt-3 sm:min-h-[560px] sm:px-4 sm:pt-4">
      <div className="relative flex h-12 items-center gap-3 rounded-lg bg-surface-1 pr-2 pl-4">
        <span className="flex items-center gap-2 text-[14px] font-semibold">
          <span aria-hidden="true" className="size-2 rotate-45 bg-primary" />
          Atelier Nima
        </span>
        <nav aria-label="Démo" className="ml-auto flex items-center gap-1 sm:mx-auto">
          <MegaMenu
            label="Solutions"
            defaultOpen
            cards={[
              { title: "Formation", description: "Programmes, sessions, émargement et attestations en un seul endroit.", href: "#formation", icon: <GraduationCap />, meta: "26 fonctionnalités" },
              { title: "Apprentissage", description: "Contrats, rythme d'alternance et suivi des apprentis, de bout en bout.", href: "#apprentissage", icon: <Users />, meta: "18 fonctionnalités" },
              { title: "Plateforme de cours", description: "Parcours en ligne, quiz et classes virtuelles à ta marque.", href: "#cours", icon: <BookOpen />, meta: "Nouveau" },
            ]}
            groups={[
              {
                title: "Par besoin",
                links: [
                  { label: "Créer un programme", href: "#creer", icon: <Sparkles /> },
                  { label: "Automatiser l'administratif", href: "#admin", icon: <Workflow /> },
                  { label: "Préparer un audit", href: "#audit", icon: <ShieldCheck /> },
                  { label: "Facturer et relancer", href: "#facturer", icon: <Receipt /> },
                ],
              },
              {
                title: "Par fonctionnalité",
                columns: 2,
                links: [
                  { label: "Planning", href: "#planning", icon: <CalendarClock /> },
                  { label: "Signatures", href: "#signatures", icon: <FileSignature /> },
                  { label: "Documents", href: "#documents", icon: <Files /> },
                  { label: "E-mails", href: "#emails", icon: <Mail /> },
                  { label: "Statistiques", href: "#stats", icon: <ChartNoAxesCombined />, badge: "Bêta" },
                  { label: "Exports", href: "#exports", icon: <FileSpreadsheet /> },
                ],
              },
            ]}
            footer={{ text: "Un seul outil pour la formation, l'apprentissage et les cours en ligne.", link: { label: "Toutes les fonctionnalités", href: "#tout" } }}
          />
          <a href="#tarifs" className="hidden h-9 items-center rounded-md px-2.5 text-[14px] text-muted-foreground hover:text-foreground sm:inline-flex">
            Tarifs
          </a>
        </nav>
      </div>
    </Stage>
  );
}

function FlowingMenuDemo() {
  return (
    <Stage className="px-2 sm:px-6">
      <FlowingMenu
        label="Menu du studio"
        items={[
          { label: "Projets", href: "#projets", meta: "24 réalisations · 2019–2026", ticker: ["Identités", "Sites", "Applications"] },
          { label: "Studio", href: "#studio", meta: "Six personnes · Cotonou et Lyon", ticker: ["Design", "Code", "Écriture"] },
          { label: "Journal", href: "#journal", meta: "Un article par mois", ticker: ["Méthode", "Coulisses", "Outils"] },
          { label: "Contact", href: "#contact", meta: "Réponse sous 48 h", ticker: ["Écris-nous", "Passe nous voir"] },
        ]}
      />
    </Stage>
  );
}

const ARTICLE = [
  ["Avant de commencer", "Le registre s'ajoute à un projet shadcn existant : une ligne dans components.json, puis chaque élément s'installe avec la commande add. Rien n'est copié dans ton globals.css sans que tu le voies."],
  ["Déclarer le registre", "Ajoute l'adresse du registre sous la clé registries. Les éléments s'installent ensuite par leur nom, avec leurs dépendances déclarées, dans components/dahomey."],
  ["Installer un élément", "La commande télécharge les fichiers, installe les paquets npm nécessaires et ajoute les variables de thème manquantes. Tu peux relancer la commande : elle te demande avant d'écraser un fichier."],
  ["Choisir un thème", "Les dix thèmes changent --primary, --brand-2 et --brand-3. Chaque élément suit ces trois variables, en clair comme en sombre."],
  ["Mettre à jour", "Une nouvelle version d'un élément se récupère avec la même commande. Compare les fichiers avant d'accepter : ils sont à toi, tu as pu les modifier."],
  ["Accessibilité", "Les éléments animés respectent prefers-reduced-motion, les contrôles se pilotent au clavier et chaque page passe axe en clair et en sombre."],
];

function BackToTopDemo() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <div className="relative">
      <div ref={box} tabIndex={0} aria-label="Article de démonstration" className="h-[380px] overflow-y-auto rounded-xl bg-background px-5 py-6 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-10">
        <h3 id="btt-top" className="text-[22px] font-semibold tracking-[-0.03em]">
          Installer le registre
        </h3>
        <p className="mt-2 text-[13px] text-muted-foreground">Fais défiler : le bouton apparaît après 160 px et son anneau suit ta lecture.</p>
        {[...ARTICLE, ...ARTICLE].map(([h, p], i) => (
          <section key={i} className="mt-7 max-w-[620px]">
            <h4 className="text-[15px] font-semibold">{h}</h4>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{p}</p>
          </section>
        ))}
      </div>
      <BackToTop container={box} position="absolute" threshold={160} focusTarget="#btt-top" />
    </div>
  );
}

/* -------------------------------------------------------------- feedback */

function BannerDemo() {
  const [key, setKey] = React.useState(0);
  const now = React.useMemo(() => new Date(), []);
  const inDays = (d: number) => new Date(now.getTime() + d * 86_400_000 - 3_600_000);
  return (
    <div className="grid gap-3 overflow-hidden rounded-xl bg-background" key={key}>
      <Banner tag="Nouveau" action={{ label: "Voir les nouveautés", href: "#nouveautes" }}>
        Les icônes animées sont arrivées : chacune joue son geste au survol.
      </Banner>
      <TrialBanner endsAt={inDays(5)} totalDays={14} now={now} href="#offres" />
      <TrialBanner endsAt={inDays(2)} totalDays={14} now={now} href="#offres" />
      <Banner tag="Maintenance" tone="neutral" dismissible={false} action={{ label: "Page d'état", href: "#etat" }}>
        Intervention prévue dimanche de 2 h à 3 h : l&apos;éditeur sera en lecture seule.
      </Banner>
      <div className="px-4 pb-3">
        <button type="button" onClick={() => setKey((k) => k + 1)} className="rounded-md px-2 py-1 text-[12.5px] text-muted-foreground hover:bg-surface-1 hover:text-foreground">
          Réafficher les bannières
        </button>
      </div>
    </div>
  );
}

function ImpersonationDemo() {
  const [started] = React.useState(() => Date.now() - 252_000);
  const [ended, setEnded] = React.useState(false);
  return (
    <div className="overflow-hidden rounded-xl bg-background">
      {ended ? (
        <div className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-[13px]">
          <span className="text-muted-foreground">Session terminée : tu es revenu sur ton compte.</span>
          <button type="button" onClick={() => setEnded(false)} className="rounded-md px-2 py-1 text-[12.5px] hover:bg-surface-1">
            Recommencer
          </button>
        </div>
      ) : (
        <ImpersonationBanner
          user={{ name: "Awa Mensah", email: "awa.mensah@exemple.bj", role: "Gestionnaire" }}
          startedAt={started}
          readOnly
          onExit={() => new Promise<void>((resolve) => setTimeout(() => (setEnded(true), resolve()), 700))}
        />
      )}
      <div aria-hidden="true" className="grid gap-2 p-4 opacity-60">
        <div className="h-3 w-40 rounded bg-surface-2" />
        <div className="h-24 rounded-lg bg-surface-1" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- sections */

function PainPointsDemo() {
  return (
    <Stage className="py-10 sm:py-14">
      <PainPoints
        eyebrow="Ce qu'on remplace"
        items={[
          { pain: "la double saisie", coveredBy: "Fiche unique", icon: <Layers /> },
          { pain: "les relances oubliées", coveredBy: "Relances automatiques", icon: <BellRing /> },
          { pain: "les feuilles d'émargement", coveredBy: "Signature en ligne", icon: <FileSignature /> },
          { pain: "les outils éparpillés", coveredBy: "Espace de travail", icon: <Boxes /> },
          { pain: "les exports à la main", coveredBy: "Exports comptables", icon: <FileSpreadsheet /> },
          { pain: "les audits stressants", coveredBy: "Suivi des preuves", icon: <ShieldCheck /> },
        ]}
        description="Chaque corvée a sa réponse dans l'outil : survole une case pour la voir tomber."
      />
    </Stage>
  );
}

function Hero3DDemo() {
  return (
    <Stage className="py-8 sm:px-10 sm:py-12">
      <Hero3D
        eyebrow="Assistant en ligne"
        title={
          <>
            Un assistant qui <span className="text-primary">répond</span> pendant que tu travailles.
          </>
        }
        description="Il lit tes documents, répond à tes clients et te passe la main quand il le faut. Change son état pour le voir écouter, réfléchir et parler."
        action={{ label: "Essayer l'assistant", href: "#essai" }}
        secondary={{ label: "Voir une démo", href: "#demo" }}
        facts={["Sans carte bancaire", "Prêt en 5 minutes", "Tes données restent à toi"]}
        bot="capsule"
        botLabel="Assistant"
      />
    </Stage>
  );
}

function CtaStagesDemo() {
  return (
    <Stage className="p-3 sm:p-6">
      <CtaStages
        eyebrow="Prêt quand tu l'es"
        title={
          <>
            Tes prochains clients sont <span className="text-primary">déjà là.</span>
          </>
        }
        description="Dis-nous à qui tu vends : on les trouve, on leur écrit et on remplit ton agenda."
        action={{ label: "Commencer", href: "#commencer" }}
        secondary={{ label: "Lire la documentation", href: "#docs" }}
        stages={["Trouvé", "Contacté", "A répondu", "Qualifié", "Rendez-vous", "Client"]}
        stagesLabel="Le parcours d'un prospect"
      />
    </Stage>
  );
}

function TrustSealsDemo() {
  return (
    <Stage className="px-0 py-0 sm:px-0 sm:py-0">
      <TrustSeals
        label="Nos engagements"
        seals={[
          { ring: "Conçu pour le RGPD", label: "RGPD", caption: "Registre des traitements et demandes de droits intégrés.", icon: <ShieldCheck /> },
          { ring: "Données hébergées en Europe", label: "UE", caption: "Serveurs à Paris et Francfort, sauvegardes chiffrées.", icon: <MapPin /> },
          { ring: "Chiffré au repos et en transit", label: "AES", caption: "TLS 1.3 sur le réseau, AES-256 sur les disques.", icon: <LockKeyhole /> },
          { ring: "Disponibilité mesurée chaque minute", label: "99,9 %", caption: "Page d'état publique et historique des incidents.", icon: <ServerCog /> },
        ]}
      />
    </Stage>
  );
}

function OrbitDemo() {
  return (
    <Stage className="py-8">
      <OrbitShowcase
        core={
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" fill="var(--primary)" />
          </svg>
        }
        coreLabel="Survole un pilier pour le découvrir."
        items={[
          { label: "Bouger", description: "Une activité courte chaque jour, à ton rythme.", icon: <Sparkles /> },
          { label: "Penser", description: "Dix minutes de calme pour ranger ta tête.", icon: <BookOpen /> },
          { label: "Manger", description: "Des repas simples, préparés en avance.", icon: <Handshake /> },
          { label: "Dormir", description: "Une heure fixe, l'écran posé avant.", icon: <Clock3 /> },
          { label: "Partager", description: "Un moment avec les tiens, sans téléphone.", icon: <Users /> },
        ]}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- display */

function LiveCardDemo() {
  return (
    <Stage className="grid min-h-[300px] place-items-center">
      <LiveCard
        label="Prochain rendez-vous"
        tag="Démo"
        entries={[
          { day: "Mar.", time: "10:30", title: "Coopérative Agbo", status: "Réservé par ton assistant", person: "Koffi Agbodjan", role: "Directeur commercial" },
          { day: "Mer.", time: "14:00", title: "Studio Lumière", status: "Confirmé par e-mail", person: "Inès Dossou", role: "Fondatrice" },
          { day: "Jeu.", time: "09:15", title: "Pharmacie du Port", status: "Réservé par ton assistant", person: "Marc Houngbo", role: "Pharmacien titulaire" },
        ]}
      />
    </Stage>
  );
}

function PageGlyphDemo() {
  const a = React.useRef<GlyphHandle | null>(null);
  const b = React.useRef<GlyphHandle | null>(null);
  const c = React.useRef<GlyphHandle | null>(null);
  return (
    <Stage className="grid gap-4 md:grid-cols-3">
      <div className="rounded-lg bg-surface-1 p-5">
        <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">À côté du titre</p>
        <div className="mt-4 flex items-center gap-3">
          <PageGlyph icon={<KanbanIcon ref={a} trigger="manual" />} play={a} tone="primary" size={40} />
          <div>
            <p className="text-[17px] font-semibold tracking-[-0.02em]">Projets</p>
            <p className="text-[12.5px] text-muted-foreground">12 en cours</p>
          </div>
        </div>
      </div>
      <div className="rounded-lg bg-surface-1 p-5">
        <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">En tête de fenêtre</p>
        <div className="mt-4 rounded-lg bg-background p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
          <PageGlyph icon={<CalendarCheckIcon ref={b} trigger="manual" />} play={b} tone="brand-2" size={32} />
          <p className="mt-3 text-[14px] font-semibold">Nouveau rendez-vous</p>
          <p className="text-[12px] text-muted-foreground">Choisis un créneau dans l&apos;agenda.</p>
        </div>
      </div>
      <div className="rounded-lg bg-surface-1 p-5">
        <p className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">Au-dessus d&apos;un état vide</p>
        <div className="mt-4 flex flex-col items-center py-2 text-center">
          <PageGlyph icon={<ChatTextIcon ref={c} trigger="manual" />} play={c} tone="brand-3" size={56} />
          <p className="mt-4 text-[14px] font-semibold">Aucun message</p>
          <p className="text-[12px] text-muted-foreground">Les conversations arrivent ici.</p>
        </div>
      </div>
    </Stage>
  );
}

function StepListDemo() {
  return (
    <Stage className="mx-auto max-w-[720px]">
      <StepList
        label="Démarrer en quatre étapes"
        items={[
          { title: "Déclarer le registre", description: "Une ligne dans components.json : l'adresse du registre sous registries.", meta: "1 min" },
          { title: "Choisir un thème", description: "Dix thèmes, en clair et en sombre ; les éléments suivent tes couleurs.", meta: "2 min" },
          { title: "Installer un élément", description: "La commande add pose les fichiers dans components/dahomey et installe les paquets.", meta: "30 s" },
          { title: "Le faire tien", description: "Les fichiers sont à toi : change les textes, les tailles, les comportements.", meta: "Libre" },
        ]}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- mockups */

function PipelineDemo() {
  return (
    <Stage className="p-3 sm:p-6">
      <MockupPipeline
        stages={[
          { id: "lead", title: "À traiter" },
          { id: "talk", title: "En discussion" },
          { id: "offer", title: "Proposition" },
          { id: "won", title: "Gagnée" },
        ]}
        deals={[
          { id: "a", name: "Coopérative Agbo", amount: 420000, stage: "lead", owner: "Koffi Agbodjan" },
          { id: "b", name: "Studio Lumière", amount: 180000, stage: "lead", owner: "Inès Dossou" },
          { id: "c", name: "Pharmacie du Port", amount: 260000, stage: "talk", owner: "Marc Houngbo" },
          { id: "d", name: "Atelier Nima", amount: 95000, stage: "talk", owner: "Awa Mensah" },
          { id: "e", name: "Lycée Behanzin", amount: 640000, stage: "offer", owner: "Koffi Agbodjan" },
          { id: "f", name: "Hôtel du Lac", amount: 310000, stage: "won", owner: "Inès Dossou" },
        ]}
        moves={[
          { id: "c", to: "offer" },
          { id: "e", to: "won" },
          { id: "a", to: "talk" },
          { id: "c", to: "won" },
          { id: "b", to: "talk" },
        ]}
      />
    </Stage>
  );
}

function InvoiceDemo() {
  return (
    <Stage className="p-3 sm:p-6">
      <MockupInvoice
        number="F-2026-042"
        client={{ name: "Coopérative Agbo", address: "Lot 12, Cotonou" }}
        lines={[
          { label: "Atelier de cadrage (2 jours)", quantity: 2, unit: 90000 },
          { label: "Maquettes des écrans clés", quantity: 6, unit: 24000 },
          { label: "Intégration et recette", quantity: 4, unit: 60000 },
          { label: "Formation de l'équipe", quantity: 1, unit: 45000 },
        ]}
      />
    </Stage>
  );
}

function WorkflowDemo() {
  return (
    <Stage className="p-3 sm:p-6">
      <MockupWorkflow
        name="Relance d'une facture impayée"
        nodes={[
          { kind: "Déclencheur", title: "Échéance dépassée", detail: "Chaque matin à 8 h", log: "F-2026-038 en retard de 3 jours" },
          { kind: "Condition", title: "Montant au-delà de 100 €", detail: "Sinon, on attend la fin du mois", log: "1 450,00 € : condition remplie" },
          { kind: "Action", title: "Envoyer la relance", detail: "Modèle « Relance courtoise »", log: "E-mail envoyé à la comptabilité" },
          { kind: "Action", title: "Prévenir le responsable", detail: "Notification dans l'espace", log: "Koffi Agbodjan prévenu" },
        ]}
      />
    </Stage>
  );
}
