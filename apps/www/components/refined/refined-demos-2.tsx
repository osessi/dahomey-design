"use client";

/* The live demos of the second batch of the showcase family (site pieces, subscription, app screens). */
import * as React from "react";
import { CalendarClock, ClipboardCheck, FileCheck2, GraduationCap, Mail, MessageCircle, Phone, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { ActivityFeed } from "@/registry/dahomey/ui/refined/activity-feed";
import { AiIsland, type IslandState } from "@/registry/dahomey/ui/refined/ai-island";
import { ArticleFigure, ArticleReader, BlogIndex, PullQuote, type Article } from "@/registry/dahomey/ui/refined/blog-kit";
import { CancelFlow } from "@/registry/dahomey/ui/refined/cancel-flow";
import { CardFan } from "@/registry/dahomey/ui/refined/card-fan";
import { CreditPacks } from "@/registry/dahomey/ui/refined/credit-packs";
import { CursorMaskReveal } from "@/registry/dahomey/ui/refined/cursor-mask-reveal";
import { DeviceFrame } from "@/registry/dahomey/ui/refined/device-frame";
import { FileManager } from "@/registry/dahomey/ui/refined/file-manager";
import { FloatingContact } from "@/registry/dahomey/ui/refined/floating-contact";
import type { FileNode, OrgNode } from "@/registry/dahomey/ui/refined/kit-core";
import { LoyaltyCard } from "@/registry/dahomey/ui/refined/loyalty-card";
import { OrgChart } from "@/registry/dahomey/ui/refined/org-chart";
import { PipelineBar } from "@/registry/dahomey/ui/refined/pipeline-bar";
import { PlanPicker } from "@/registry/dahomey/ui/refined/plan-picker";
import { PublicSchedule } from "@/registry/dahomey/ui/refined/public-schedule";
import { ReferralCard } from "@/registry/dahomey/ui/refined/referral-card";
import { ReviewList, StarRating } from "@/registry/dahomey/ui/refined/review-stars";
import { SmoothScroll, useSmoothScroll } from "@/registry/dahomey/ui/refined/smooth-scroll";
import { StepTimeline } from "@/registry/dahomey/ui/refined/step-timeline";
import { TextHoverOutline } from "@/registry/dahomey/ui/refined/text-hover-outline";
import { VideoRoom } from "@/registry/dahomey/ui/refined/video-room";

/** Room each demo takes before it mounts, so the page does not jump. */
export const HEIGHT_2: Record<string, number> = {
  "floating-contact": 520,
  "smooth-scroll": 460,
  "blog-kit": 900,
  "card-fan": 520,
  "text-hover-outline": 260,
  "cursor-mask-reveal": 420,
  "device-frame": 640,
  "ai-island": 360,
  "plan-picker": 620,
  "cancel-flow": 200,
  "credit-packs": 520,
  "loyalty-card": 520,
  "referral-card": 560,
  "file-manager": 480,
  "activity-feed": 560,
  "pipeline-bar": 300,
  "step-timeline": 560,
  "org-chart": 520,
  "video-room": 600,
  "review-stars": 620,
  "public-schedule": 620,
};

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;

const P = "/demo-media/photos";

/** A demo of the second batch, or null when the slug is not one of them. */
export function RefinedDemo2({ slug }: { slug: string }): React.ReactElement | null {
  switch (slug) {
    case "floating-contact":
      return <FloatingContactDemo />;
    case "smooth-scroll":
      return <SmoothScrollDemo />;
    case "blog-kit":
      return <BlogDemo />;
    case "card-fan":
      return <CardFanDemo />;
    case "text-hover-outline":
      return (
        <Stage className="grid gap-3 py-10 sm:px-10">
          <TextHoverOutline text="Ganvié" />
          <p className="text-center font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Passe le pointeur sur le mot</p>
        </Stage>
      );
    case "cursor-mask-reveal":
      return <MaskDemo />;
    case "device-frame":
      return <DeviceDemo />;
    case "ai-island":
      return <IslandDemo />;
    case "plan-picker":
      return <PlanDemo />;
    case "cancel-flow":
      return <CancelDemo />;
    case "credit-packs":
      return (
        <Stage className="mx-auto max-w-[720px]">
          <CreditPacks
            used={1680}
            allowance={2000}
            resetsOn="2027-01-01"
            packs={[
              { id: "s", credits: 500, price: 900 },
              { id: "m", credits: 2000, price: 3000, tag: "Courant" },
              { id: "l", credits: 10000, price: 12000 },
            ]}
          />
        </Stage>
      );
    case "loyalty-card":
      return (
        <Stage className="grid place-items-center py-8">
          <LoyaltyCard
            member="Awa Houngbo"
            since="mars 2025"
            points={1340}
            tiers={[
              { name: "Cauri", from: 0 },
              { name: "Lagune", from: 500 },
              { name: "Palais", from: 2000 },
            ]}
            stamps={7}
            stampReward="une livraison offerte"
            rewards={[
              { label: "Livraison prioritaire", detail: "Dès le palier Lagune", unlocked: true },
              { label: "−10 % sur les paniers de plus de 30 €", unlocked: true },
              { label: "Accès aux ventes privées", detail: "Palier Palais" },
            ]}
          />
        </Stage>
      );
    case "referral-card":
      return (
        <Stage className="grid place-items-center py-8">
          <ReferralCard
            link="https://atelier-nima.bj/i/awa-7k2"
            reward="un mois offert"
            message="Je t'invite sur l'Atelier : on a chacun un mois offert."
            messageHref={(text) => `https://wa.me/?text=${text}`}
            earned="2 mois"
            referrals={[
              { name: "Koffi Adjovi", status: "rewarded", date: "12 nov." },
              { name: "Mariam Sossou", status: "joined", date: "3 déc." },
              { name: "Jules Ahouandjinou", status: "invited", date: "14 déc." },
            ]}
          />
        </Stage>
      );
    case "file-manager":
      return (
        <Stage className="p-2 sm:p-4">
          <FileManager root={FILES} defaultFolder="awa" />
        </Stage>
      );
    case "activity-feed":
      return <ActivityDemo />;
    case "pipeline-bar":
      return <PipelineDemo />;
    case "step-timeline":
      return (
        <Stage className="mx-auto max-w-[640px]">
          <StepTimeline
            title="Dossier de certification"
            steps={[
              { id: "a", title: "Dépôt du dossier", status: "done", date: "4 nov.", icon: <FileCheck2 /> },
              { id: "b", title: "Analyse documentaire", status: "done", date: "18 nov.", icon: <ClipboardCheck /> },
              {
                id: "c",
                title: "Audit sur site",
                status: "current",
                date: "Avant le 20 déc.",
                icon: <CalendarClock />,
                description: "L'auditrice passe une journée sur place. Prépare les preuves des indicateurs et la liste des personnes à rencontrer.",
                tasks: [{ label: "Choisir la date avec l'auditrice", done: true }, { label: "Rassembler les preuves des 32 indicateurs" }, { label: "Prévenir l'équipe pédagogique" }],
                actions: [
                  { label: "Envoyer la convocation", onClick: () => {}, primary: true },
                  { label: "Voir les indicateurs", onClick: () => {} },
                ],
              },
              { id: "d", title: "Rapport et décision", status: "upcoming", date: "Janvier", icon: <GraduationCap /> },
              { id: "e", title: "Certificat", status: "upcoming", icon: <Send /> },
            ]}
          />
        </Stage>
      );
    case "org-chart":
      return (
        <Stage className="p-2 sm:p-4">
          <OrgChart
            defaultValue={ORG}
            kinds={[
              { id: "dir", label: "Direction", tone: "primary" },
              { id: "ped", label: "Pédagogie", tone: "brand-2" },
              { id: "adm", label: "Administration", tone: "brand-3" },
              { id: "ext", label: "Intervenant", tone: "neutral" },
            ]}
          />
        </Stage>
      );
    case "video-room":
      return <RoomDemo />;
    case "review-stars":
      return <ReviewDemo />;
    case "public-schedule":
      return (
        <Stage>
          <PublicSchedule sessions={SESSIONS} defaultMonth={{ year: 2027, month: 0 }} waitlistHref={(s) => `#attente-${s.id}`} />
        </Stage>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------ site pieces */

function FloatingContactDemo() {
  return (
    <Stage className="relative min-h-[500px] overflow-hidden">
      <div aria-hidden="true" className="grid max-w-[520px] gap-3 opacity-80">
        <span className="h-3 w-24 rounded-full bg-surface-2" />
        <span className="h-7 w-80 max-w-full rounded-md bg-surface-2" />
        <span className="h-3 w-full rounded-full bg-surface-1" />
        <span className="h-3 w-11/12 rounded-full bg-surface-1" />
        <span className="h-3 w-2/3 rounded-full bg-surface-1" />
      </div>
      <FloatingContact
        position="absolute"
        defaultOpen
        person="Awa Houngbo"
        role="Atelier Nima · accueil"
        hours={{ days: [1, 2, 3, 4, 5], from: "08:30", to: "18:00", timeZone: "Africa/Porto-Novo" }}
        channels={[
          { label: "Message", detail: "+229 01 97 00 00 00", href: "https://wa.me/22901970000000", icon: <MessageCircle /> },
          { label: "E-mail", detail: "bonjour@atelier-nima.bj", href: "mailto:bonjour@atelier-nima.bj", icon: <Mail /> },
          { label: "Téléphone", detail: "Du lundi au vendredi", href: "tel:+22901970000000", icon: <Phone /> },
          { label: "Prendre rendez-vous", detail: "30 min en visio", href: "#rdv", icon: <CalendarClock /> },
        ]}
      />
    </Stage>
  );
}

const CHAPTERS = [
  ["Le lac", "Ganvié est bâtie sur le lac Nokoué : maisons sur pilotis, marchés flottants, pirogues pour tout trajet. On y arrive par l'eau depuis Abomey-Calavi."],
  ["Les pirogues", "Chaque famille a la sienne. Les plus grandes portent le marché du matin ; les plus fines servent à la pêche dans les acadjas, ces enclos de branchages plantés dans l'eau."],
  ["Le marché", "Il se tient sur l'eau, de pirogue à pirogue : poisson fumé, légumes, tissus. Les vendeuses passent d'un client à l'autre sans quitter leur embarcation."],
  ["La mangrove", "Au bord du lac, les palétuviers abritent les jeunes poissons. Leur préservation compte autant que les filets pour la pêche des années à venir."],
  ["Y aller", "Les embarcadères ouvrent tôt. Compte une demi-journée, un guide du village et de l'eau ; le soleil tape fort sur le lac dès dix heures."],
];

function ChapterNav() {
  const { scrollTo, smooth } = useSmoothScroll();
  return (
    <nav aria-label="Chapitres" className="flex flex-wrap items-center gap-1.5">
      {CHAPTERS.map(([title], i) => (
        <button
          key={title}
          type="button"
          onClick={() => scrollTo(`#ss-${i}`)}
          className="h-7 rounded-full px-3 text-[12px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {title}
        </button>
      ))}
      <span className="ml-auto font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">{smooth ? "Lissé" : "Natif"}</span>
    </nav>
  );
}

function SmoothScrollDemo() {
  const wrapper = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(true);
  return (
    <Stage className="grid gap-3">
      <SmoothScroll enabled={on} wrapperRef={wrapper} contentRef={content}>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            Défilement lissé
          </label>
        </div>
        <ChapterNav />
        <div ref={wrapper} tabIndex={0} aria-label="Récit à faire défiler" className="h-[300px] overflow-y-auto rounded-lg bg-surface-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div ref={content} className="grid gap-10 p-5 sm:p-8">
            {CHAPTERS.map(([title, text], i) => (
              <section key={title} id={`ss-${i}`} aria-labelledby={`ss-${i}-t`} className="grid gap-3 outline-none">
                <p className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">Chapitre {i + 1}</p>
                <h4 id={`ss-${i}-t`} className="text-[22px] font-semibold tracking-[-0.02em]">
                  {title}
                </h4>
                <p className="max-w-[560px] text-[14.5px] leading-relaxed text-muted-foreground">{text}</p>
                {i % 2 === 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={[`${P}/ganvie-lac.webp`, `${P}/ganvie-pirogue.webp`, `${P}/ganvie-mangrove.webp`][i / 2]} alt="" className="aspect-[16/7] w-full max-w-[560px] rounded-lg object-cover" />
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </SmoothScroll>
    </Stage>
  );
}

const ARTICLES: Article[] = [
  {
    slug: "kente",
    href: "#kente",
    title: "Le métier à tisser, une interface de 400 ans",
    excerpt: "Les bandes de kente se tissent sur un métier étroit, puis se cousent côte à côte : une grille modulaire bien avant nos systèmes de design.",
    category: "Artisanat",
    author: "Mariam Sossou",
    date: "2026-12-12",
    minutes: 7,
    image: { src: `${P}/kente-metier.webp`, alt: "Un métier à tisser et ses fils tendus" },
  },
  {
    slug: "ouidah",
    href: "#ouidah",
    title: "Lire une fresque de Ouidah",
    excerpt: "Couleurs, symboles et ordre de lecture d'un mur peint.",
    category: "Patrimoine",
    author: "Koffi Adjovi",
    date: "2026-12-05",
    minutes: 5,
    image: { src: `${P}/ouidah-fresque.webp`, alt: "Une fresque murale à Ouidah" },
  },
  {
    slug: "ganvie",
    href: "#ganvie",
    title: "Une journée sur le lac Nokoué",
    excerpt: "Du marché flottant aux acadjas, ce que l'eau organise.",
    category: "Voyage",
    author: "Awa Houngbo",
    date: "2026-11-28",
    minutes: 9,
    image: { src: `${P}/ganvie-pirogue.webp`, alt: "Une pirogue sur le lac" },
  },
  {
    slug: "motifs",
    href: "#motifs",
    title: "Douze motifs et ce qu'ils disent",
    excerpt: "Un petit lexique des motifs tissés, du plus courant au plus rare.",
    category: "Artisanat",
    author: "Mariam Sossou",
    date: "2026-11-20",
    minutes: 6,
    image: { src: `${P}/kente-motifs.webp`, alt: "" },
  },
  {
    slug: "abomey",
    href: "#abomey",
    title: "Abomey en fleurs",
    excerpt: "Les bougainvilliers des palais, saison après saison.",
    category: "Voyage",
    author: "Jules Ahouandjinou",
    date: "2026-11-11",
    minutes: 4,
    image: { src: `${P}/abomey-bougainvillier.webp`, alt: "" },
  },
  {
    slug: "tata",
    href: "#tata",
    title: "Le tata, maison-forteresse",
    excerpt: "Une architecture de terre pensée pour durer et pour défendre.",
    category: "Patrimoine",
    author: "Koffi Adjovi",
    date: "2026-10-30",
    minutes: 8,
    image: { src: `${P}/ouidah-tata.webp`, alt: "" },
  },
];

function BlogDemo() {
  const [view, setView] = React.useState<"index" | "reader">("index");
  const box = React.useRef<HTMLDivElement>(null);
  return (
    <Stage className="grid gap-4">
      <div role="group" aria-label="Vue" className="flex gap-1 self-start rounded-lg bg-surface-2 p-1">
        {(["index", "reader"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={cn(
              "h-8 rounded-md px-3 text-[13px]",
              view === v ? "bg-surface-1 font-medium shadow-[0_1px_2px_rgb(0_0_0/0.12)]" : "text-muted-foreground hover:text-foreground",
              "focus-visible:outline-2 focus-visible:outline-ring",
            )}
          >
            {v === "index" ? "Index" : "Lecture"}
          </button>
        ))}
      </div>
      {view === "index" ? (
        <BlogIndex articles={ARTICLES} title="Le journal" intro="Notes de terrain, artisanat et patrimoine : ce qu'on apprend en faisant." />
      ) : (
        <div ref={box} className="h-[760px] overflow-y-auto rounded-lg bg-background">
          <ArticleReader
            scroller={box}
            article={ARTICLES[0]}
            standfirst="Les bandes de kente se tissent sur un métier étroit, puis se cousent côte à côte. Une grille modulaire, des règles de composition, des variantes : tout y est."
            sections={[
              {
                id: "bk-bande",
                title: "Une bande à la fois",
                content: (
                  <>
                    <p>Le métier ne tisse qu&apos;une bande d&apos;une dizaine de centimètres. Le tisserand en produit des dizaines, toutes de même largeur, avant de les assembler en pagne.</p>
                    <p>Cette contrainte, au lieu de limiter, organise : chaque bande est un module, et le motif naît de leur juxtaposition.</p>
                  </>
                ),
              },
              {
                id: "bk-grille",
                title: "La grille avant le motif",
                content: (
                  <>
                    <p>Le motif se pense en damier : des blocs de trame alternent avec des passages unis. On décide de la grille d&apos;abord, des couleurs ensuite.</p>
                    <PullQuote cite="Un tisserand d'Agbozume">On ne choisit pas une couleur, on choisit où elle revient.</PullQuote>
                    <p>La répétition crée le rythme, l&apos;exception crée le regard.</p>
                  </>
                ),
              },
              {
                id: "bk-variantes",
                title: "Des variantes, pas des copies",
                content: (
                  <>
                    <p>Deux pagnes du même motif ne sont jamais identiques : la tension du fil, l&apos;ordre des bandes et les petites erreurs les distinguent.</p>
                    <ArticleFigure src={`${P}/kente-bandes.webp`} alt="Des bandes tissées posées côte à côte" caption="Les bandes, avant d'être cousues." credit="Photo Dahomey" />
                    <p>C&apos;est la leçon pour nos composants : des règles fermes et de la place pour la variation.</p>
                  </>
                ),
              },
            ]}
          />
        </div>
      )}
    </Stage>
  );
}

function CardFanDemo() {
  return (
    <Stage className="px-2 sm:px-6">
      <CardFan
        label="Films de la semaine"
        cards={[
          { id: "1", title: "Le lac debout", meta: "Documentaire · 52 min", image: `${P}/ganvie-maison.webp`, alt: "Une maison sur pilotis à Ganvié" },
          { id: "2", title: "Les fils du roi", meta: "Fiction · 1 h 34", image: `${P}/kente-tafi.webp`, alt: "Un tissu kente coloré" },
          { id: "3", title: "Mangrove", meta: "Court métrage · 18 min", image: `${P}/ganvie-mangrove.webp`, alt: "La mangrove au bord du lac" },
          { id: "4", title: "Mémoires de Ouidah", meta: "Documentaire · 1 h 12", image: `${P}/ouidah-fresque.webp`, alt: "Une fresque à Ouidah" },
          { id: "5", title: "La plage de Cotonou", meta: "Série · 6 × 26 min", image: `${P}/cotonou-plage.webp`, alt: "La plage de Cotonou" },
          { id: "6", title: "Bougainvillier", meta: "Fiction · 1 h 41", image: `${P}/abomey-bougainvillier.webp`, alt: "Des bougainvilliers à Abomey" },
          { id: "7", title: "Pirogue", meta: "Animation · 9 min", image: `${P}/ganvie-pirogue.webp`, alt: "Une pirogue sur le lac" },
        ]}
      />
    </Stage>
  );
}

function MaskDemo() {
  const face = (inverse: boolean) => (
    <div className={cn("grid min-h-[360px] content-center gap-5 p-8 sm:p-12", inverse ? "bg-primary text-primary-foreground" : "bg-surface-1 text-foreground")}>
      <p className={cn("font-mono text-[11px] tracking-[0.1em] uppercase", inverse ? "opacity-80" : "text-muted-foreground")}>{inverse ? "Ce qu'on fait vraiment" : "Ce qu'on croit qu'on fait"}</p>
      <p className="max-w-[640px] text-[30px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[40px]">
        {inverse ? (
          <>
            On écoute, on <span data-reveal-grow>retire</span> ce qui gêne, et on livre ce qui sert.
          </>
        ) : (
          <>
            On dessine des écrans <span data-reveal-grow>magnifiques</span> et on les livre vite.
          </>
        )}
      </p>
    </div>
  );
  return (
    <Stage className="p-2 sm:p-4">
      <CursorMaskReveal reveal={face(true)}>{face(false)}</CursorMaskReveal>
    </Stage>
  );
}

function PhoneScreen() {
  return (
    <div className="grid gap-4 px-5 pt-3">
      <p className="text-[30px] font-semibold tracking-[-0.03em]">Commandes</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${P}/ouidah-boutique.webp`} alt="" className="aspect-[16/10] w-full rounded-2xl object-cover" />
      {[
        ["Panier de fruits", "Livré à 10 h 12", "18 500 F"],
        ["Pagne tissé", "En préparation", "32 000 F"],
        ["Savon noir × 3", "Livré hier", "4 500 F"],
      ].map(([a, b, c]) => (
        <div key={a} className="flex items-center gap-3 border-b border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] pb-3 text-[17px]">
          <span className="grid size-11 place-items-center rounded-xl bg-surface-2 text-[18px]">◆</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{a}</span>
            <span className="block text-[14px] text-muted-foreground">{b}</span>
          </span>
          <span className="font-mono text-[15px]">{c}</span>
        </div>
      ))}
    </div>
  );
}

function DeviceDemo() {
  return (
    <Stage className="relative grid gap-8 sm:block sm:pt-6 sm:pb-16">
      <DeviceFrame device="browser" url="atelier-nima.bj/journal" label="La page d'accueil du journal dans un navigateur" className="sm:w-[80%]">
        <div className="grid h-full grid-cols-[1.1fr_1fr] gap-12 p-16">
          <div className="grid content-center gap-6">
            <p className="font-mono text-[15px] tracking-[0.1em] text-muted-foreground uppercase">Le journal</p>
            <p className="text-[64px] leading-[1.02] font-semibold tracking-[-0.04em]">Ce qu&apos;on apprend en faisant.</p>
            <p className="text-[22px] leading-relaxed text-muted-foreground">Artisanat, patrimoine et notes de terrain, un article par semaine.</p>
            <span className="inline-flex h-14 w-fit items-center rounded-xl bg-primary px-7 text-[20px] font-medium text-primary-foreground">Lire le dernier</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${P}/kente-palmier.webp`} alt="" className="h-full w-full rounded-3xl object-cover" />
        </div>
      </DeviceFrame>
      <DeviceFrame device="phone" label="L'écran des commandes sur un téléphone" className="mx-auto max-w-[260px] sm:absolute sm:right-6 sm:bottom-5 sm:w-[25%] sm:max-w-[230px]">
        <PhoneScreen />
      </DeviceFrame>
    </Stage>
  );
}

const ISLAND_STEPS = ["Lecture de 3 factures", "Comparaison avec le devis", "Rédaction de la réponse"];
const ISLAND_LABELS: Record<IslandState, string> = { idle: "Au repos", listening: "Écoute", thinking: "Travaille", answer: "Répond", error: "Erreur" };

function IslandDemo() {
  const [state, setState] = React.useState<IslandState>("answer");
  const [step, setStep] = React.useState(0);
  const [since, setSince] = React.useState(0);
  const pick = (st: IslandState) => {
    if (st === "listening") setSince(Date.now());
    if (st === "thinking") setStep(0);
    setState(st);
  };
  // Listening hands over to the work after a moment; the work walks its steps, then answers.
  React.useEffect(() => {
    if (state === "listening") {
      const id = window.setTimeout(() => pick("thinking"), 3200);
      return () => window.clearTimeout(id);
    }
    if (state !== "thinking") return;
    const id = window.setTimeout(() => (step < ISLAND_STEPS.length - 1 ? setStep(step + 1) : setState("answer")), 1500);
    return () => window.clearTimeout(id);
  }, [state, step]);
  return (
    <Stage className="grid min-h-[340px] content-start gap-8">
      <div role="radiogroup" aria-label="État de l'assistant" className="flex flex-wrap justify-center gap-1.5">
        {(Object.keys(ISLAND_LABELS) as IslandState[]).map((st) => (
          <button
            key={st}
            type="button"
            role="radio"
            aria-checked={state === st}
            onClick={() => pick(st)}
            className={cn(
              "h-8 rounded-full px-3 text-[12.5px]",
              state === st ? "bg-foreground font-medium text-background" : "text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] hover:text-foreground",
              "focus-visible:outline-2 focus-visible:outline-ring",
            )}
          >
            {ISLAND_LABELS[st]}
          </button>
        ))}
      </div>
      <AiIsland
        state={state}
        name="Assistant"
        step={ISLAND_STEPS[step]}
        stepIndex={step}
        stepCount={ISLAND_STEPS.length}
        listeningSince={since}
        onAsk={() => pick("listening")}
        onRetry={() => pick("thinking")}
        answer={
          <>
            Les trois factures de novembre font <strong className="font-semibold text-[#f5f6f0]">412 500 F</strong>, soit 7 500 F de plus que le devis : la livraison du 18 n&apos;était pas prévue.
          </>
        }
        actions={[
          { label: "Ajouter au devis", onClick: () => {} },
          { label: "Copier", onClick: () => {} },
        ]}
      />
    </Stage>
  );
}

/* ------------------------------------------------------------ subscription */

function PlanDemo() {
  return (
    <Stage>
      <PlanPicker
        currentPlan="essentiel"
        currentSeats={3}
        defaultPlan="equipe"
        plans={[
          {
            id: "essentiel",
            name: "Essentiel",
            blurb: "Pour démarrer seul ou à deux.",
            price: { monthly: 1500, yearly: 1250 },
            features: ["Projets illimités", "Export PDF", "Aide par e-mail"],
            maxSeats: 3,
          },
          {
            id: "equipe",
            name: "Équipe",
            blurb: "Pour une équipe qui partage tout.",
            price: { monthly: 2400, yearly: 2000 },
            features: ["Tout Essentiel", "Rôles et droits", "Historique d'un an", "Aide prioritaire"],
            tag: "Conseillé",
          },
          {
            id: "studio",
            name: "Studio",
            blurb: "Pour plusieurs équipes et clients.",
            price: { monthly: 3900, yearly: 3250 },
            features: ["Tout Équipe", "Espaces clients", "Domaine à toi", "Interlocuteur dédié"],
          },
        ]}
      />
    </Stage>
  );
}

function CancelDemo() {
  return (
    <Stage className="grid min-h-[180px] place-items-center gap-3">
      <div className="flex w-full max-w-[520px] flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-1 p-4">
        <div>
          <p className="text-[14px] font-semibold">Formule Équipe · 3 sièges</p>
          <p className="text-[12.5px] text-muted-foreground">Prochain prélèvement le 1er janvier 2027</p>
        </div>
        <CancelFlow
          planName="Équipe"
          activeUntil="2026-12-31"
          reasons={[
            {
              id: "price",
              label: "C'est trop cher pour nous",
              offer: {
                title: "−30 % pendant trois mois",
                text: "On applique la remise dès la prochaine facture, sans engagement : tu peux résilier ensuite comme aujourd'hui.",
                accept: "Prendre la remise",
              },
            },
            {
              id: "pause",
              label: "On ne s'en sert pas en ce moment",
              offer: { title: "Mettre en pause deux mois", text: "Ton espace reste intact, rien n'est facturé pendant la pause, puis l'abonnement reprend seul.", accept: "Mettre en pause" },
            },
            {
              id: "missing",
              label: "Il manque une fonction",
              offer: { title: "Parlons-en vingt minutes", text: "Dis-nous ce qui manque : si c'est prévu, on te donne la date ; sinon, on t'aide à exporter proprement.", accept: "Réserver un appel" },
            },
            { id: "other", label: "Autre raison" },
          ]}
        />
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------ app screens */

const FILES: FileNode = {
  id: "root",
  name: "Documents",
  kind: "folder",
  children: [
    {
      id: "form",
      name: "Formations 2026",
      kind: "folder",
      children: [
        {
          id: "compta",
          name: "Comptabilité de base",
          kind: "folder",
          children: [
            {
              id: "awa",
              name: "Awa Houngbo",
              kind: "folder",
              children: [
                { id: "f1", name: "Convention signée.pdf", kind: "file", size: 248_000, modified: "2026-11-04", by: "Awa Houngbo" },
                { id: "f2", name: "Feuille d'émargement.pdf", kind: "file", size: 96_400, modified: "2026-12-02", by: "Koffi Adjovi" },
                { id: "f3", name: "Attestation de fin.pdf", kind: "file", size: 118_000, modified: "2026-12-15", by: "Koffi Adjovi" },
                { id: "f4", name: "Évaluation.xlsx", kind: "file", size: 42_800, modified: "2026-12-12", by: "Mariam Sossou" },
                { id: "f5", name: "Photo de groupe.webp", kind: "file", size: 1_420_000, modified: "2026-12-12", by: "Mariam Sossou", thumb: `${P}/ganvie-restaurant.webp` },
                { id: "f6", name: "Notes.docx", kind: "file", size: 31_200, modified: "2026-11-21", by: "Awa Houngbo" },
                { id: "awa-x", name: "Exercices", kind: "folder", modified: "2026-11-30", children: [{ id: "f7", name: "Bilan simplifié.pdf", kind: "file", size: 88_000 }] },
              ],
            },
            { id: "koffi", name: "Koffi Adjovi", kind: "folder", children: [{ id: "f8", name: "Convention signée.pdf", kind: "file", size: 251_000 }] },
          ],
        },
        { id: "excel", name: "Tableur avancé", kind: "folder", children: [] },
      ],
    },
    { id: "modeles", name: "Modèles", kind: "folder", children: [{ id: "f9", name: "Convention.docx", kind: "file", size: 52_000 }] },
    {
      id: "photos",
      name: "Photos",
      kind: "folder",
      children: [
        { id: "f10", name: "Ganvié.webp", kind: "file", size: 980_000, thumb: `${P}/ganvie-lac.webp` },
        { id: "f11", name: "Tissage.webp", kind: "file", size: 1_100_000, thumb: `${P}/kente-metier.webp` },
      ],
    },
  ],
};

function ActivityDemo() {
  return (
    <Stage>
      <ActivityFeed
        now={new Date("2026-12-16T17:00:00")}
        me="Awa Houngbo"
        events={[
          { id: "1", kind: "created", at: "2026-12-12T09:14:00", actor: "Awa Houngbo", text: "a créé la facture F-2026-042" },
          { id: "2", kind: "sent", at: "2026-12-12T09:20:00", actor: "Awa Houngbo", text: "l'a envoyée à Coopérative Agbo" },
          { id: "3", kind: "viewed", at: "2026-12-14T11:02:00", actor: "Coopérative Agbo", text: "l'a ouverte deux fois" },
          { id: "4", kind: "reminder", at: "2026-12-15T08:00:00", actor: "Relance automatique", text: "a rappelé l'échéance du 20 décembre" },
          {
            id: "5",
            kind: "comment",
            at: "2026-12-15T10:31:00",
            actor: "Koffi Adjovi",
            text: "a commenté",
            quote: "Le client demande le détail de la ligne « déplacement ». Je joins le justificatif.",
          },
          { id: "6", kind: "attachment", at: "2026-12-15T10:32:00", actor: "Koffi Adjovi", text: "a joint Justificatif déplacement.pdf" },
          { id: "7", kind: "paid", at: "2026-12-16T15:48:00", actor: "Coopérative Agbo", text: "a payé 180 000 F par virement" },
        ]}
        attachments={[
          { id: "a1", name: "F-2026-042.pdf", size: 182_000, href: "#f", by: "Awa" },
          { id: "a2", name: "Justificatif déplacement.pdf", size: 64_300, href: "#j", by: "Koffi" },
          { id: "a3", name: "Bon de commande.png", size: 412_000, href: "#b", by: "Client" },
        ]}
      />
    </Stage>
  );
}

function PipelineDemo() {
  const [stage, setStage] = React.useState<string | null>(null);
  const stages = [
    { id: "new", label: "Nouveaux", count: 6 },
    { id: "docs", label: "Pièces reçues", count: 14 },
    { id: "review", label: "En analyse", count: 11 },
    { id: "audit", label: "Audit planifié", count: 9 },
    { id: "done", label: "Certifiés", count: 8 },
  ];
  const files: [string, string][] = [
    ["Centre Lagune", "review"],
    ["Atelier Nima", "audit"],
    ["École du Port", "docs"],
    ["Institut Kpasse", "done"],
    ["Formations Agbo", "new"],
    ["Coopérative Zou", "review"],
  ];
  return (
    <Stage className="grid gap-5">
      <PipelineBar stages={stages} label="dossiers" value={stage} onValueChange={setStage} />
      <ul className="grid gap-1 text-[13px]">
        {files
          .filter(([, s]) => !stage || s === stage)
          .map(([name, s]) => (
            <li key={name} className="flex items-center justify-between rounded-md bg-surface-1 px-3 py-2">
              {name}
              <span className="font-mono text-[11px] text-muted-foreground">{stages.find((x) => x.id === s)?.label}</span>
            </li>
          ))}
      </ul>
    </Stage>
  );
}

const ORG: OrgNode = {
  id: "d",
  name: "Awa Houngbo",
  role: "Directrice",
  kind: "dir",
  children: [
    {
      id: "p",
      name: "Koffi Adjovi",
      role: "Responsable pédagogique",
      kind: "ped",
      children: [
        { id: "p1", name: "Mariam Sossou", role: "Formatrice comptabilité", kind: "ped" },
        { id: "p2", name: "Jules Ahouandjinou", role: "Formateur tableur", kind: "ext" },
      ],
    },
    {
      id: "a",
      name: "Rachida Dossou",
      role: "Responsable administrative",
      kind: "adm",
      children: [{ id: "a1", name: "Fabrice Gbaguidi", role: "Chargé d'accueil", kind: "adm" }],
    },
  ],
};

function RoomDemo() {
  const [start] = React.useState(() => Date.now() - 42 * 60_000);
  const m = 60_000;
  return (
    <Stage className="p-2 sm:p-4">
      <VideoRoom
        title="Comptabilité de base · séance 4"
        me="u-awa"
        startedAt={start}
        screen={{ by: "Mariam Sossou", image: `${P}/kente-bandes.webp`, alt: "Diapositive : des bandes tissées pour illustrer le classement des comptes" }}
        participants={[
          { id: "u-mariam", name: "Mariam Sossou", host: true, sessions: [{ join: start - 5 * m, leave: start + 60 * m }] },
          { id: "u-awa", name: "Awa Houngbo", muted: true, sessions: [{ join: start, leave: start + 60 * m }] },
          {
            id: "u-koffi",
            name: "Koffi Adjovi",
            hand: true,
            sessions: [
              { join: start + 3 * m, leave: start + 20 * m },
              { join: start + 24 * m, leave: start + 60 * m },
            ],
            quality: 2,
          },
          { id: "u-jules", name: "Jules Ahouandjinou", muted: true, sessions: [{ join: start + 12 * m, leave: start + 60 * m }], quality: 1 },
          { id: "u-notes", name: "Prise de notes", role: "Assistant", picture: "/demo-media/avatars/bot-orb.webp", muted: true },
        ]}
        messages={[
          { id: "1", author: "Koffi Adjovi", text: "Je reviens, coupure de réseau.", at: "10:22" },
          { id: "2", author: "Mariam Sossou", text: "Le support est dans les documents de la formation.", at: "10:31" },
        ]}
      />
    </Stage>
  );
}

function ReviewDemo() {
  const [given, setGiven] = React.useState(0);
  return (
    <Stage className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-surface-1 p-4">
        <div>
          <p className="text-[14px] font-semibold">Ta formation est finie : qu&apos;en as-tu pensé ?</p>
          <p className="text-[12.5px] text-muted-foreground">{given ? "Merci, ta note est enregistrée." : "Une note suffit, un mot aide encore plus."}</p>
        </div>
        <StarRating value={given} onValueChange={setGiven} labels={["Décevant", "Moyen", "Bien", "Très bien", "Excellent"]} />
      </div>
      <ReviewList
        reviews={[
          {
            id: "1",
            author: "Mariam Sossou",
            rating: 5,
            date: "2026-12-10",
            title: "Clair et concret",
            text: "Des exemples tirés de vrais bilans, un rythme tenable après le travail. J'ai enfin compris le plan comptable.",
            verified: true,
            helpful: 4,
            reply: "Merci Mariam, à bientôt pour le module tableur.",
          },
          { id: "2", author: "Koffi Adjovi", rating: 4, date: "2026-12-02", text: "Très bien, mais les séances du soir finissaient souvent en retard.", verified: true, helpful: 2 },
          {
            id: "3",
            author: "Jules Ahouandjinou",
            rating: 5,
            date: "2026-11-25",
            title: "Formatrice excellente",
            text: "Patiente et précise. Les exercices corrigés valent la formation à eux seuls.",
          },
          {
            id: "4",
            author: "Rachida Dossou",
            rating: 3,
            date: "2026-11-19",
            text: "Bon contenu, mais la plateforme de cours plantait sur mon téléphone.",
            helpful: 1,
            reply: "C'est corrigé depuis la mise à jour du 22 novembre. Merci du signalement.",
          },
          { id: "5", author: "Fabrice Gbaguidi", rating: 5, date: "2026-11-08", text: "Je recommande, surtout pour qui part de zéro.", verified: true },
        ]}
      />
    </Stage>
  );
}

const SESSIONS = [
  { id: "s1", title: "Comptabilité de base", category: "Gestion", start: "2027-01-06T09:00:00", duration: "3 jours", place: "Cotonou", seats: 12, seatsLeft: 5, href: "#s1" },
  { id: "s2", title: "Tableur avancé", category: "Bureautique", start: "2027-01-06T14:00:00", duration: "3 h", place: "En ligne", remote: true, seats: 20, seatsLeft: 2, href: "#s2" },
  { id: "s3", title: "Prise de parole en public", category: "Communication", start: "2027-01-13T09:00:00", duration: "2 jours", place: "Porto-Novo", seats: 10, seatsLeft: 0, href: "#s3" },
  { id: "s4", title: "Paie et déclarations", category: "Gestion", start: "2027-01-20T09:00:00", duration: "1 jour", place: "Cotonou", seats: 12, seatsLeft: 9, href: "#s4" },
  { id: "s5", title: "Écrire pour le web", category: "Communication", start: "2027-01-27T10:00:00", duration: "4 h", place: "En ligne", remote: true, seats: 25, seatsLeft: 18, href: "#s5" },
  { id: "s6", title: "Tableur : premiers pas", category: "Bureautique", start: "2027-02-03T09:00:00", duration: "1 jour", place: "Abomey", seats: 10, seatsLeft: 6, href: "#s6" },
];
