"use client";

import * as React from "react";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  Camera,
  ClipboardList,
  FileText,
  FolderKanban,
  House,
  Mail,
  MessageCircle,
  MessagesSquare,
  Mic,
  Package,
  Receipt,
  Sheet,
  StickyNote,
  Store,
  User,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AccountingExport, type LedgerEntry } from "@/registry/dahomey/ui/refined/accounting-export";
import { CardGrid } from "@/registry/dahomey/ui/refined/card-grid";
import { ChoiceCards } from "@/registry/dahomey/ui/refined/choice-cards";
import { EligibilityCheck } from "@/registry/dahomey/ui/refined/eligibility-check";
import { EmojiReactions } from "@/registry/dahomey/ui/refined/emoji-reactions";
import { EntityGraph } from "@/registry/dahomey/ui/refined/entity-graph";
import { FeatureCard } from "@/registry/dahomey/ui/refined/feature-illustrations";
import { Gantt } from "@/registry/dahomey/ui/refined/gantt";
import { LegalPage } from "@/registry/dahomey/ui/refined/legal-page";
import { MobileTabBar } from "@/registry/dahomey/ui/refined/mobile-tab-bar";
import { Nudge } from "@/registry/dahomey/ui/refined/nudge";
import { PhotoGallery } from "@/registry/dahomey/ui/refined/photo-gallery";
import { RadialMenu } from "@/registry/dahomey/ui/refined/radial-menu";
import { RecordDrawer, type RecordData } from "@/registry/dahomey/ui/refined/record-drawer";
import { ScrollTiltScreen } from "@/registry/dahomey/ui/refined/scroll-tilt-screen";
import { SegmentSpotlight } from "@/registry/dahomey/ui/refined/segment-spotlight";
import { SplitEditor } from "@/registry/dahomey/ui/refined/split-editor";
import { SprintPanel } from "@/registry/dahomey/ui/refined/sprint-panel";
import { StrokeHighlight } from "@/registry/dahomey/ui/refined/stroke-highlight";
import { TextFlip } from "@/registry/dahomey/ui/refined/text-flip";
import { ToolFunnel } from "@/registry/dahomey/ui/refined/tool-funnel";
import { UsageCaps } from "@/registry/dahomey/ui/refined/usage-caps";
import { VoicePicker } from "@/registry/dahomey/ui/refined/voice-picker";

const P = "/demo-media/photos/";
const B = "/demo-media/benin/";

/** Room each demo of this part takes before it mounts. */
export const LOT17_1_HEIGHT: Record<string, number> = {
  "radial-menu": 300,
  "mobile-tab-bar": 520,
  nudge: 220,
  "legal-page": 720,
  "tool-funnel": 400,
  "segment-spotlight": 620,
  "scroll-tilt-screen": 620,
  "eligibility-check": 360,
  "feature-illustrations": 600,
  "card-grid": 760,
  "photo-gallery": 560,
  "text-flip": 240,
  "stroke-highlight": 320,
  "choice-cards": 360,
  gantt: 480,
  "sprint-panel": 520,
  "record-drawer": 240,
  "entity-graph": 520,
  "accounting-export": 640,
  "usage-caps": 520,
  "emoji-reactions": 420,
  "voice-picker": 420,
  "split-editor": 520,
};

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;

/** A live demo of one item of this part, or null for a slug it does not know. */
export function Lot17Part1Demo({ slug }: { slug: string }) {
  switch (slug) {
    case "radial-menu":
      return <RadialDemo />;
    case "mobile-tab-bar":
      return <TabBarDemo />;
    case "nudge":
      return <NudgeDemo />;
    case "legal-page":
      return <LegalDemo />;
    case "tool-funnel":
      return <FunnelDemo />;
    case "segment-spotlight":
      return <SpotlightDemo />;
    case "scroll-tilt-screen":
      return <TiltDemo />;
    case "eligibility-check":
      return <EligibilityDemo />;
    case "feature-illustrations":
      return <IllustrationsDemo />;
    case "card-grid":
      return <CardGridDemo />;
    case "photo-gallery":
      return <GalleryDemo />;
    case "text-flip":
      return <TextFlipDemo />;
    case "stroke-highlight":
      return <StrokeDemo />;
    case "choice-cards":
      return <ChoiceDemo />;
    case "gantt":
      return <GanttDemo />;
    case "sprint-panel":
      return <SprintDemo />;
    case "record-drawer":
      return <DrawerDemo />;
    case "entity-graph":
      return <GraphDemo />;
    case "accounting-export":
      return <ExportDemo />;
    case "usage-caps":
      return <CapsDemo />;
    case "emoji-reactions":
      return <ReactionsDemo />;
    case "voice-picker":
      return <VoiceDemo />;
    case "split-editor":
      return <EditorDemo />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------ navigation */

function RadialDemo() {
  const [last, setLast] = React.useState<string | null>(null);
  const acts = (prefix: string) => [
    { label: "Note", icon: <StickyNote />, onSelect: () => setLast(`${prefix} : note`) },
    { label: "Tâche", icon: <ClipboardList />, onSelect: () => setLast(`${prefix} : tâche`) },
    { label: "Rendez-vous", icon: <CalendarDays />, onSelect: () => setLast(`${prefix} : rendez-vous`) },
    { label: "Photo", icon: <Camera />, onSelect: () => setLast(`${prefix} : photo`) },
    { label: "Message", icon: <MessageCircle />, onSelect: () => setLast(`${prefix} : message`) },
  ];
  return (
    <Stage className="grid min-h-[300px] gap-6 sm:grid-cols-2">
      <div className="grid place-items-center gap-3 pt-24">
        <RadialMenu label="Créer" actions={acts("Arc")} />
        <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">Arc</p>
      </div>
      <div className="grid place-items-center gap-3 pt-24">
        <RadialMenu label="Créer en spirale" actions={acts("Spirale")} radius={60} spiral={13} start={-215} end={-15} />
        <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">Spirale</p>
      </div>
      <p aria-live="polite" className="text-center text-[13px] text-muted-foreground sm:col-span-2">
        {last ? `Choisi — ${last}` : "Ouvre un menu et choisis une action."}
      </p>
    </Stage>
  );
}

function TabBarDemo() {
  return (
    <Stage className="grid place-items-center">
      <div className="relative flex h-[460px] w-full max-w-[340px] flex-col overflow-hidden rounded-[36px] bg-[var(--surface-2)] p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        <div className="flex items-center justify-between px-3 pt-1 font-mono text-[11px] text-muted-foreground">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-full bg-foreground/90" />
          <span>5G</span>
        </div>
        <div className="mt-4 grid flex-1 content-start gap-2 px-2">
          <p className="text-[20px] font-semibold tracking-[-0.02em]">Commandes</p>
          {["Coopérative Agbo · 12 sacs", "Atelier Nima · 3 rouleaux", "Hôtel du Lac · 40 couverts"].map((t, i) => (
            <div key={t} className="flex items-center justify-between rounded-xl bg-[var(--surface-1)] px-3 py-2.5 text-[13px]">
              {t}
              <span className="font-mono text-[10.5px] text-muted-foreground">{["En route", "Prête", "Payée"][i]}</span>
            </div>
          ))}
        </div>
        <MobileTabBar
          defaultValue="orders"
          items={[
            { id: "home", label: "Accueil", icon: <House /> },
            { id: "orders", label: "Commandes", icon: <Package />, badge: 3 },
            { id: "shop", label: "Boutique", icon: <Store /> },
            { id: "me", label: "Profil", icon: <UserRound /> },
          ]}
          actions={[
            { label: "Nouvelle commande", icon: <Package /> },
            { label: "Nouveau client", icon: <User /> },
            { label: "Encaisser", icon: <Wallet /> },
          ]}
        />
      </div>
    </Stage>
  );
}

function NudgeDemo() {
  const [key, setKey] = React.useState(0);
  const [gone, setGone] = React.useState(false);
  return (
    <Stage className="grid gap-4">
      <div className="text-[13px] text-muted-foreground">Session « Gestion de stock » · mardi 16 décembre</div>
      {!gone ? (
        <Nudge key={key} count={3} action={{ label: "Relancer" }} later={{ label: "Plus tard" }} onDismiss={() => setGone(true)}>
          apprenants n&apos;ont pas encore signé la feuille de ce matin.
        </Nudge>
      ) : (
        <button
          type="button"
          onClick={() => {
            setGone(false);
            setKey((k) => k + 1);
          }}
          className="justify-self-start rounded-md text-[13px] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          Rejouer la ligne
        </button>
      )}
      <Nudge action={{ label: "Compléter" }}>Ton profil d&apos;organisme est rempli aux deux tiers : il manque le numéro de déclaration.</Nudge>
    </Stage>
  );
}

/* ------------------------------------------------------------- sections */

function LegalDemo() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="max-h-[720px] overflow-y-auto rounded-xl bg-background p-5 sm:p-8">
      <LegalPage
        title="Politique de confidentialité"
        eyebrow="Atelier Nima · Document"
        updated="3 décembre 2026"
        stickyTop={16}
        intro={<p>Ce que nous collectons quand tu utilises nos services, pourquoi, combien de temps nous le gardons et comment tu peux y accéder.</p>}
        sections={[
          { id: "lg-qui", title: "Qui est responsable", body: <p>L&apos;Atelier Nima, SARL au capital de 1 000 000 F CFA, lot 12, quartier Gbégamey, Cotonou. Pour toute question : <a href="#lg-contact">confidentialite@atelier-nima.bj</a>.</p> },
          {
            id: "lg-donnees",
            title: "Données collectées",
            body: (
              <>
                <p>Nous collectons uniquement ce qui sert à te rendre le service :</p>
                <ul>
                  <li><strong>Compte</strong> : nom, adresse e-mail, mot de passe chiffré.</li>
                  <li><strong>Commandes</strong> : adresse de livraison, articles, montants.</li>
                  <li><strong>Usage</strong> : pages vues, sans traceur publicitaire.</li>
                </ul>
              </>
            ),
          },
          { id: "lg-duree", title: "Durée de conservation", body: <p>Les données de compte sont gardées tant que le compte est ouvert, puis trois ans. Les pièces comptables sont gardées dix ans, comme la loi le demande.</p> },
          { id: "lg-droits", title: "Tes droits", body: <p>Tu peux accéder à tes données, les corriger, les faire effacer ou en recevoir une copie. Écris-nous : nous répondons sous un mois.</p> },
          { id: "lg-contact", title: "Nous écrire", body: <p>Par e-mail ou par courrier à l&apos;adresse ci-dessus. Tu peux aussi saisir l&apos;autorité de protection des données de ton pays.</p> },
        ]}
      />
    </div>
  );
}

function FunnelDemo() {
  return (
    <Stage className="py-8">
      <ToolFunnel
        lanes={[
          { label: "Ventes", marks: [{ name: "Tableur", icon: <Sheet /> }, { name: "Carnet de devis", icon: <FileText /> }, { name: "Relances par e-mail", icon: <Mail /> }] },
          { label: "Équipe", marks: [{ name: "Messagerie", icon: <MessagesSquare /> }, { name: "Agenda partagé", icon: <CalendarDays /> }, { name: "Liste de tâches", icon: <ClipboardList /> }] },
          { label: "Gestion", marks: [{ name: "Factures", icon: <Receipt /> }, { name: "Notes de frais", icon: <Wallet /> }, { name: "Rapports", icon: <BarChart3 /> }] },
        ]}
        target={{ name: "Ton espace", caption: "Ventes, équipe et gestion", icon: <FolderKanban /> }}
      />
    </Stage>
  );
}

function SpotlightDemo() {
  return (
    <Stage>
      <SegmentSpotlight
        segments={[
          {
            id: "artisans",
            label: "Artisans",
            title: "Tes commandes et ton atelier, sans le carnet à spirale.",
            text: "Les devis partent en deux minutes, les acomptes sont suivis, et l'atelier sait quoi tisser cette semaine.",
            points: ["Devis et factures depuis le téléphone", "Acomptes et soldes rappelés tout seuls", "Planning d'atelier partagé avec l'équipe"],
            image: { src: `${P}kente-metier.webp`, alt: "Un métier à tisser le kente, fils tendus" },
            quote: { text: "Je ne cherche plus mes devis dans trois cahiers. Mes clients paient plus vite.", name: "Kossi Amegah", role: "Tisserand, Tafi" },
            stat: { value: "2 min", label: "pour un devis" },
          },
          {
            id: "hotels",
            label: "Hôtels",
            title: "Les réservations, le ménage et la caisse au même endroit.",
            text: "Chaque chambre a son état, chaque client sa note, et la caisse du soir se ferme sans ressaisie.",
            points: ["Planning des chambres en temps réel", "Note client tenue au fil du séjour", "Clôture de caisse en un écran"],
            image: { src: `${P}ganvie-restaurant.webp`, alt: "Un restaurant sur pilotis au bord du lac" },
            quote: { text: "Le soir, la caisse tombe juste. Avant, on y passait une heure.", name: "Inès Dossou", role: "Gérante, Ganvié" },
            stat: { value: "1 écran", label: "pour la clôture" },
          },
          {
            id: "boutiques",
            label: "Boutiques",
            title: "Le stock suit les ventes, pas l'inverse.",
            text: "Chaque vente décompte le stock, les ruptures préviennent avant d'arriver, la vitrine en ligne reste à jour.",
            points: ["Encaissement mobile et reçus", "Alerte avant rupture", "Vitrine en ligne synchronisée"],
            image: { src: `${P}ouidah-boutique.webp`, alt: "L'espace boutique d'un musée, étagères et objets" },
            quote: { text: "On voit enfin ce qui part et ce qui dort.", name: "Marc Houngbo", role: "Boutique, Ouidah" },
            stat: { value: "0", label: "ressaisie le soir" },
          },
        ]}
      />
    </Stage>
  );
}

function TiltDemo() {
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="h-[620px] overflow-y-auto rounded-xl bg-background">
      <div className="grid h-[300px] place-items-center px-6 text-center text-[13px] text-muted-foreground">Fais défiler ce cadre : l&apos;écran se redresse en arrivant.</div>
      <div className="px-4 pb-24 sm:px-8">
        <ScrollTiltScreen
          container={box}
          heading={
            <>
              <p className="font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">Reportage</p>
              <h3 className="mt-2 text-[26px] leading-tight font-semibold tracking-[-0.03em] text-balance">Ganvié, la cité sur l&apos;eau, en un coup d&apos;œil</h3>
            </>
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${P}ganvie-lac.webp`} alt="Les maisons sur pilotis de Ganvié sur le lac Nokoué" className="size-full object-cover" />
        </ScrollTiltScreen>
      </div>
      <div className="h-[200px]" />
    </div>
  );
}

function EligibilityDemo() {
  return (
    <Stage>
      <EligibilityCheck
        title="Aide à la formation"
        questions={[
          { id: "pro", text: "Exerces-tu une activité professionnelle aujourd'hui ?", help: "Salarié, indépendant ou commerçant.", expect: true, reason: "L'aide est réservée aux personnes en activité." },
          { id: "an", text: "As-tu déjà eu cette aide cette année ?", expect: false, reason: "L'aide se demande une fois par an." },
          { id: "heures", text: "La formation dure-t-elle au moins 14 heures ?", help: "Deux jours pleins, ou quatre demi-journées.", expect: true, reason: "Les formations de moins de 14 heures ne sont pas prises en charge." },
        ]}
        eligibleText="Ta demande peut partir. Prévois ton dernier bulletin de paie ou ta carte professionnelle."
        action={{ label: "Préparer ma demande", href: "#demande" }}
      />
    </Stage>
  );
}

function IllustrationsDemo() {
  return (
    <Stage>
      <div className="grid gap-3 sm:grid-cols-2">
        <FeatureCard kind="focus" title="Une chose à la fois" text="La tâche du moment au premier plan, le reste attend sans disparaître." />
        <FeatureCard kind="speed" title="La réponse avant la fin de la phrase" text="Une touche, deux mots, le bon écran. Sans menu à fouiller." />
        <FeatureCard kind="scale" title="De un à cent sans tout refaire" text="Ce qui marche pour une équipe marche pour dix : mêmes gestes, mêmes écrans." />
        <FeatureCard kind="release" title="De l'idée à la mise en ligne" text="Chaque changement passe la relecture et les tests avant d'arriver chez toi." />
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------- affichage */

function CardGridDemo() {
  return (
    <Stage>
      <CardGrid
        cards={[
          { id: "ganvie", title: "Ganvié, la cité lacustre", category: "Reportage", meta: "2026 · Lac Nokoué", image: { src: `${P}ganvie-maison.webp`, alt: "Une maison sur pilotis à Ganvié" }, description: "Trois jours sur l'eau avec les familles de pêcheurs : les pirogues, le marché flottant, l'école.", details: [{ label: "Format", value: "Série de 24 photos" }, { label: "Lieu", value: "Ganvié" }], href: "#ganvie" },
          { id: "kente", title: "Les motifs du kente", category: "Artisanat", meta: "2025 · Tafi", image: { src: `${P}kente-motifs.webp`, alt: "Des bandes de kente aux motifs colorés" }, description: "Le métier, les fils et les noms des motifs, racontés par les tisserands.", details: [{ label: "Format", value: "Livret de 40 pages" }, { label: "Lieu", value: "Tafi" }] },
          { id: "ouidah", title: "La fresque de Ouidah", category: "Patrimoine", meta: "2026 · Ouidah", image: { src: `${P}ouidah-fresque.webp`, alt: "Une fresque murale colorée à Ouidah" }, description: "Une fresque peinte en une semaine, photographiée du premier trait au dernier.", details: [{ label: "Format", value: "Film de 6 minutes" }] },
          { id: "pirogue", title: "La pirogue du matin", category: "Reportage", meta: "2026 · Ganvié", image: { src: `${P}ganvie-pirogue.webp`, alt: "Une pirogue sur le lac au petit matin" }, description: "Le départ des pêcheurs avant le lever du jour." },
          { id: "tata", title: "Tata sur la plage", category: "Patrimoine", meta: "2025 · Ouidah", image: { src: `${P}ouidah-tata.webp`, alt: "Un tata traditionnel sur la plage de Ouidah" }, description: "L'architecture des tatas, maisons-forteresses en terre." },
          { id: "tafi", title: "Le kente de Tafi", category: "Artisanat", meta: "2025 · Tafi", image: { src: `${P}kente-tafi.webp`, alt: "Des étoffes de kente aux couleurs vives" }, description: "Les couleurs du village et ce qu'elles disent." },
        ]}
      />
    </Stage>
  );
}

function GalleryDemo() {
  return (
    <Stage>
      <PhotoGallery
        albums={[
          {
            id: "ganvie",
            label: "Ganvié",
            photos: [
              { src: `${P}ganvie-lac.webp`, alt: "Le lac Nokoué et les maisons sur pilotis", caption: "Le lac au milieu de la matinée.", date: "12 mars" },
              { src: `${P}ganvie-maison.webp`, alt: "Une maison sur pilotis", date: "12 mars" },
              { src: `${P}ganvie-pirogue.webp`, alt: "Une pirogue sur le lac", date: "13 mars" },
              { src: `${P}ganvie-mangrove.webp`, alt: "La mangrove au bord du lac", date: "13 mars" },
              { src: `${P}ganvie-restaurant.webp`, alt: "Un restaurant sur pilotis", date: "14 mars" },
            ],
          },
          {
            id: "ouidah",
            label: "Ouidah",
            photos: [
              { src: `${P}ouidah-fresque.webp`, alt: "Une fresque murale", caption: "La fresque, terminée.", date: "2 avril" },
              { src: `${P}ouidah-tata.webp`, alt: "Un tata sur la plage", date: "2 avril" },
              { src: `${P}ouidah-boutique.webp`, alt: "L'espace boutique du musée", date: "3 avril" },
              { src: `${B}fort-ouidah.jpg`, alt: "Le fort portugais de Ouidah", date: "3 avril" },
              { src: `${B}mosquee-ouidah.jpg`, alt: "La mosquée de Ouidah", date: "4 avril" },
            ],
          },
          {
            id: "kente",
            label: "Kente",
            photos: [
              { src: `${P}kente-metier.webp`, alt: "Un métier à tisser", date: "20 mai" },
              { src: `${P}kente-motifs.webp`, alt: "Des motifs de kente", date: "20 mai" },
              { src: `${P}kente-bandes.webp`, alt: "Des bandes de kente", date: "21 mai" },
              { src: `${P}kente-palmier.webp`, alt: "Un kente au motif de palmier", date: "21 mai" },
            ],
          },
        ]}
      />
    </Stage>
  );
}

function TextFlipDemo() {
  return (
    <Stage className="grid min-h-[220px] place-items-center">
      <p className="text-center text-[clamp(24px,4.4vw,40px)] leading-[1.25] font-semibold tracking-[-0.03em]">
        Des interfaces <TextFlip words={["rapides", "lisibles", "accessibles", "à ta marque"]} rounds={Infinity} />
        <br />
        pour ton équipe.
      </p>
    </Stage>
  );
}

function StrokeDemo() {
  return (
    <Stage className="grid gap-5 text-[clamp(18px,2.6vw,24px)] leading-[1.6] font-medium tracking-[-0.015em]">
      <p>
        Un registre <StrokeHighlight kind="underline">pensé pour durer</StrokeHighlight>, des composants <StrokeHighlight kind="circle" delay={300}>accessibles</StrokeHighlight> et{" "}
        <StrokeHighlight kind="marker" delay={600}>
          prêts à copier
        </StrokeHighlight>
        .
      </p>
      <p>
        <StrokeHighlight kind="strike" tone="foreground" as="del">
          Trois outils
        </StrokeHighlight>{" "}
        <StrokeHighlight kind="box" tone="brand-3" delay={400}>
          Un seul espace
        </StrokeHighlight>{" "}
        pour <StrokeHighlight kind="double" tone="brand-2" delay={800}>toute l&apos;équipe</StrokeHighlight>.
      </p>
      <p className="text-[14px] font-normal text-muted-foreground">
        Survole :{" "}
        <StrokeHighlight kind="underline" trigger="hover">
          ce lien se souligne au passage
        </StrokeHighlight>
        .
      </p>
    </Stage>
  );
}

function ChoiceDemo() {
  return (
    <Stage className="grid gap-8">
      <ChoiceCards
        legend="Pour qui crées-tu cet espace ?"
        hint="Tu pourras inviter du monde plus tard."
        defaultValue={["equipe"]}
        options={[
          { value: "moi", title: "Pour moi", description: "Un espace personnel, simple à tenir.", icon: <User /> },
          { value: "equipe", title: "Pour mon équipe", description: "Jusqu'à 10 personnes, rôles et partage.", icon: <Users />, badge: "Conseillé" },
          { value: "entreprise", title: "Pour une entreprise", description: "Plusieurs équipes, facturation centrale.", icon: <Building2 /> },
        ]}
      />
      <ChoiceCards
        legend="Ce que tu veux suivre"
        multiple
        columns={4}
        defaultValue={["ventes", "stock"]}
        options={[
          { value: "ventes", title: "Ventes", icon: <Receipt /> },
          { value: "stock", title: "Stock", icon: <Package /> },
          { value: "equipe", title: "Planning", icon: <CalendarDays /> },
          { value: "alertes", title: "Alertes", icon: <Bell /> },
        ]}
      />
    </Stage>
  );
}

/* ---------------------------------------------------------------- outils */

function GanttDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <Gantt
        label="Refonte du site"
        today="2026-12-18"
        defaultTasks={[
          { id: "a", name: "Entretiens", start: "2026-12-07", end: "2026-12-11", progress: 1, group: "Cadrage" },
          { id: "b", name: "Arborescence", start: "2026-12-14", end: "2026-12-18", progress: 0.8, group: "Cadrage", dependsOn: ["a"] },
          { id: "c", name: "Maquettes", start: "2026-12-21", end: "2027-01-08", progress: 0.1, group: "Design", tone: "brand-2", dependsOn: ["b"] },
          { id: "d", name: "Relecture des textes", start: "2026-12-28", end: "2027-01-06", group: "Design", tone: "brand-2" },
          { id: "e", name: "Intégration", start: "2027-01-11", end: "2027-01-29", group: "Développement", tone: "brand-3", dependsOn: ["c"] },
          { id: "f", name: "Recette", start: "2027-02-01", end: "2027-02-05", group: "Développement", tone: "brand-3", dependsOn: ["e"] },
        ]}
      />
    </Stage>
  );
}

function SprintDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <SprintPanel
        sprints={[
          {
            id: "s12",
            name: "Sprint 12",
            start: "2026-12-07",
            end: "2026-12-20",
            status: "active",
            goal: "Ouvrir la prise de rendez-vous en ligne aux clients.",
            scope: 34,
            remaining: [34, 33, 31, 31, 28, 26, 25, 21, 19, 17, 16, 14],
            byState: [
              { label: "Fait", count: 20, tone: "primary" },
              { label: "En revue", count: 5, tone: "brand-2" },
              { label: "En cours", count: 6, tone: "brand-3" },
              { label: "À faire", count: 3, tone: "muted" },
            ],
          },
          { id: "s13", name: "Sprint 13", start: "2026-12-21", end: "2027-01-03", status: "upcoming", goal: "Rappels par SMS et annulation en un clic.", scope: 28 },
          { id: "s11", name: "Sprint 11", start: "2026-11-23", end: "2026-12-06", status: "done", scope: 30, remaining: [30, 29, 27, 25, 22, 20, 18, 15, 12, 9, 7, 4, 2, 0] },
          { id: "s10", name: "Sprint 10", start: "2026-11-09", end: "2026-11-22", status: "done", scope: 26, remaining: [26, 26, 24, 23, 22, 20, 19, 16, 14, 11, 9, 6, 4, 3] },
        ]}
      />
    </Stage>
  );
}

const PROSPECTS: RecordData[] = [
  {
    name: "Awa Mensah",
    role: "Directrice",
    company: "Coopérative Agbo",
    email: "awa@agbo.bj",
    phone: "+229 01 97 00 12 34",
    stage: "offer",
    value: "4 200 000 F CFA",
    owner: "Koffi Agbodjan",
    tags: ["Agroalimentaire", "Cotonou", "Recommandée"],
    fields: [
      { label: "Effectif", value: "45 personnes" },
      { label: "Source", value: "Salon de Cotonou" },
      { label: "Créée le", value: "4 novembre 2026" },
    ],
    activity: [
      { id: "1", kind: "stage", text: "Passée en « Proposition ».", at: "hier, 16:20", by: "Koffi Agbodjan" },
      { id: "2", kind: "email", text: "Proposition envoyée avec le planning de déploiement.", at: "hier, 16:18", by: "Koffi Agbodjan" },
      { id: "3", kind: "meeting", text: "Démo à la coopérative avec l'équipe de vente.", at: "12 déc., 10:00" },
      { id: "4", kind: "call", text: "Premier appel : besoin de suivre les commandes des 12 points de vente.", at: "5 déc., 9:30", by: "Koffi Agbodjan" },
    ],
  },
  {
    name: "Marc Houngbo",
    role: "Gérant",
    company: "Pharmacie du Port",
    email: "marc@pharmaport.bj",
    stage: "talk",
    value: "1 800 000 F CFA",
    owner: "Inès Dossou",
    tags: ["Santé"],
    fields: [{ label: "Effectif", value: "8 personnes" }],
    activity: [{ id: "1", kind: "call", text: "Rappel prévu pour parler du stock des génériques.", at: "lundi, 11:00", by: "Inès Dossou" }],
  },
];

function DrawerDemo() {
  const [open, setOpen] = React.useState(false);
  const [i, setI] = React.useState(0);
  const [records, setRecords] = React.useState(PROSPECTS);
  const r = records[i];
  const opener = React.useRef<HTMLButtonElement>(null);
  return (
    <Stage className="grid gap-3">
      <p className="text-[13px] text-muted-foreground">Clique une ligne pour ouvrir sa fiche.</p>
      <ul className="grid gap-px overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
        {records.map((p, j) => (
          <li key={p.name}>
            <button
              ref={j === 0 ? opener : undefined}
              type="button"
              onClick={() => {
                setI(j);
                setOpen(true);
              }}
              className="flex w-full items-center justify-between gap-3 bg-[var(--surface-1)] px-4 py-3 text-left text-[13.5px] hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span>
                <span className="font-medium">{p.name}</span> <span className="hidden text-muted-foreground sm:inline">· {p.company}</span>
              </span>
              <span className="font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">{p.value}</span>
            </button>
          </li>
        ))}
      </ul>
      <RecordDrawer
        open={open}
        onOpenChange={setOpen}
        record={r}
        position={{ index: i + 1, total: records.length }}
        onPrev={() => setI((x) => (x - 1 + records.length) % records.length)}
        onNext={() => setI((x) => (x + 1) % records.length)}
        stages={[
          { id: "new", label: "Nouveau" },
          { id: "talk", label: "Échange" },
          { id: "offer", label: "Proposition" },
          { id: "won", label: "Gagné" },
        ]}
        onStageChange={(stage) => setRecords((rs) => rs.map((x, j) => (j === i ? { ...x, stage } : x)))}
        onAddNote={(text) => setRecords((rs) => rs.map((x, j) => (j === i ? { ...x, activity: [{ id: String(Date.now()), kind: "note", text, at: "à l'instant", by: "Toi" }, ...x.activity] } : x)))}
      />
    </Stage>
  );
}

function GraphDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <EntityGraph
        defaultSelected="agbo"
        types={[
          { id: "org", label: "Organisations", tone: "primary" },
          { id: "personne", label: "Personnes", tone: "brand-2" },
          { id: "lieu", label: "Lieux", tone: "brand-3" },
        ]}
        nodes={[
          { id: "agbo", label: "Coopérative Agbo", type: "org" },
          { id: "nima", label: "Atelier Nima", type: "org" },
          { id: "port", label: "Pharmacie du Port", type: "org" },
          { id: "lac", label: "Hôtel du Lac", type: "org" },
          { id: "awa", label: "Awa Mensah", type: "personne" },
          { id: "koffi", label: "Koffi Agbodjan", type: "personne" },
          { id: "ines", label: "Inès Dossou", type: "personne" },
          { id: "marc", label: "Marc Houngbo", type: "personne" },
          { id: "kossi", label: "Kossi Amegah", type: "personne" },
          { id: "cotonou", label: "Cotonou", type: "lieu" },
          { id: "ouidah", label: "Ouidah", type: "lieu" },
          { id: "ganvie", label: "Ganvié", type: "lieu" },
        ]}
        links={[
          { source: "awa", target: "agbo", label: "dirige" },
          { source: "koffi", target: "agbo", label: "suit" },
          { source: "koffi", target: "nima", label: "suit" },
          { source: "ines", target: "lac", label: "gère" },
          { source: "ines", target: "port", label: "suit" },
          { source: "marc", target: "port", label: "gère" },
          { source: "kossi", target: "nima", label: "fournit" },
          { source: "agbo", target: "cotonou", label: "siège" },
          { source: "port", target: "cotonou", label: "siège" },
          { source: "nima", target: "ouidah", label: "atelier" },
          { source: "lac", target: "ganvie", label: "site" },
          { source: "agbo", target: "lac", label: "livre" },
          { source: "awa", target: "koffi", label: "contact" },
        ]}
      />
    </Stage>
  );
}

const ENTRIES: LedgerEntry[] = (() => {
  const out: LedgerEntry[] = [];
  const sales = [
    ["2026-10-06", "F-2026-101", "Coopérative Agbo", 420000],
    ["2026-10-20", "F-2026-104", "Hôtel du Lac", 310000],
    ["2026-11-03", "F-2026-112", "Atelier Nima", 95000],
    ["2026-11-14", "F-2026-118", "Lycée Behanzin", 640000],
    ["2026-11-28", "F-2026-121", "Pharmacie du Port", 260000],
    ["2026-12-02", "F-2026-125", "Studio Lumière", 180000],
  ] as const;
  for (const [date, piece, client, ht] of sales) {
    const tva = Math.round(ht * 0.18);
    const n = `VT-${piece.slice(-3)}`;
    out.push({ date, journal: "VT", number: n, account: "411000", accountLabel: "Clients", label: `${piece} ${client}`, piece, debit: ht + tva, credit: 0 });
    out.push({ date, journal: "VT", number: n, account: "706000", accountLabel: "Prestations de services", label: `${piece} ${client}`, piece, debit: 0, credit: ht });
    out.push({ date, journal: "VT", number: n, account: "443100", accountLabel: "TVA facturée", label: `${piece} ${client}`, piece, debit: 0, credit: tva });
  }
  out.push({ date: "2026-11-20", journal: "BQ", number: "BQ-044", account: "512000", accountLabel: "Banque", label: "Règlement F-2026-112", piece: "F-2026-112", debit: 112100, credit: 0 });
  out.push({ date: "2026-11-20", journal: "BQ", number: "BQ-044", account: "411000", accountLabel: "Clients", label: "Règlement F-2026-112", piece: "F-2026-112", debit: 0, credit: 112100 });
  return out;
})();

function ExportDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <AccountingExport entries={ENTRIES} currency="XOF" />
    </Stage>
  );
}

function CapsDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <UsageCaps
        dayOfMonth={18}
        daysInMonth={31}
        rows={[
          { id: "assistant", label: "Assistant de rédaction", detail: "modèle moyen", spent: 4212, cap: 8000, daily: [180, 240, 210, 260, 230, 250, 220, 270, 230, 240, 250, 260, 210, 230, 220, 250, 260, 182] },
          { id: "resume", label: "Résumés de réunion", detail: "modèle léger", spent: 7310, cap: 9000, daily: [300, 320, 410, 380, 420, 390, 450, 470, 410, 440, 420, 460, 430, 380, 410, 460, 470, 490] },
          { id: "voix", label: "Transcription vocale", detail: "minutes", spent: 6020, cap: 6000, daily: [210, 260, 300, 340, 280, 310, 360, 390, 330, 360, 380, 340, 330, 370, 350, 390, 380, 340] },
          { id: "sms", label: "SMS de rappel", spent: 940, cap: 3000, daily: [40, 55, 60, 52, 48, 61, 50, 58, 46, 53, 60, 49, 51, 57, 55, 52, 50, 42] },
        ]}
      />
    </Stage>
  );
}

function ReactionsDemo() {
  return (
    <Stage className="min-h-[400px]">
      <article className="grid max-w-[560px] gap-3 rounded-xl bg-[var(--surface-1)] p-4">
        <p className="flex items-center gap-2 text-[13px]">
          <span className="font-semibold">Inès Dossou</span>
          <span className="font-mono text-[11px] text-muted-foreground">10:42</span>
        </p>
        <p className="text-[14px] leading-relaxed">La nouvelle prise de rendez-vous est en ligne. Merci à toute l&apos;équipe pour la recette de ce week-end !</p>
        <EmojiReactions
          defaultValue={[
            { emoji: "🎉", count: 5, people: ["Awa", "Koffi", "Marc", "Kossi", "Nadia"] },
            { emoji: "🙏", count: 2, mine: true, people: ["Toi", "Awa"] },
            { emoji: "🚀", count: 1, people: ["Koffi"] },
          ]}
        />
      </article>
    </Stage>
  );
}

function VoiceDemo() {
  const V = "/demo-media/voice/";
  return (
    <Stage>
      <VoicePicker
        defaultValue="nadia"
        voices={[
          { id: "nadia", name: "Nadia", language: "Français", description: "Accueil chaleureux, débit posé", src: `${V}fr-femme-accueil.mp3` },
          { id: "jules", name: "Jules", language: "Français", description: "Voix grave, rassurante", src: `${V}fr-homme-accueil.mp3` },
          { id: "lea", name: "Léa", language: "Français", description: "Claire, pour les réponses", src: `${V}fr-femme-reponse.mp3` },
          { id: "grace", name: "Grace", language: "English", description: "Warm greeting", src: `${V}en-female-greeting.mp3` },
          { id: "tom", name: "Tom", language: "English", description: "Calm and direct", src: `${V}en-male-greeting.mp3` },
        ]}
      />
      <p className="mt-3 flex items-center gap-2 text-[12px] text-muted-foreground">
        <Mic className="size-3.5" aria-hidden="true" />
        Extraits de démonstration : écoute avant de choisir.
      </p>
    </Stage>
  );
}

const ARTICLE = `# Ouvrir la prise de rendez-vous

Depuis lundi, tes clients **réservent seuls** un créneau, sans appeler. Voici ce qui change pour l'équipe.

## Ce que voit le client

- Les créneaux libres de la semaine
- Un rappel par SMS la veille
- L'annulation en *un seul clic*

> Le plus dur n'était pas l'outil, c'était de tenir l'agenda à jour.

## Pour l'équipe

1. Bloque tes absences dans l'agenda
2. Vérifie les rendez-vous du matin
3. Note le compte rendu après chaque visite

Toutes les questions vont dans le canal \`#rendez-vous\`, ou sur [la page d'aide](https://design.dahomey.dev).
`;

function EditorDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <SplitEditor defaultValue={ARTICLE} height={400} />
    </Stage>
  );
}
