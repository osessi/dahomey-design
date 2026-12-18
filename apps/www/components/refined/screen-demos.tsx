"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import folder from "@/registry/dahomey/ui/isometric/figures/folder";
import paperMagnifier from "@/registry/dahomey/ui/isometric/figures/paper-magnifier";
import mailbox from "@/registry/dahomey/ui/isometric/figures/maison-mailbox";
import { AiDocumentBuilder } from "@/registry/dahomey/ui/refined/ai-document-builder";
import { CallLog, type Call } from "@/registry/dahomey/ui/refined/call-log";
import { ContractDetail } from "@/registry/dahomey/ui/refined/contract-detail";
import { EmailComposer, EmailHistory } from "@/registry/dahomey/ui/refined/email-composer";
import { MediaLibrary, type MediaItem, type MediaUpload } from "@/registry/dahomey/ui/refined/media-library";
import { MessageTemplates, type MessageTemplate } from "@/registry/dahomey/ui/refined/message-templates";
import { RoomingBoard } from "@/registry/dahomey/ui/refined/rooming-board";
import { TransferBoard } from "@/registry/dahomey/ui/refined/transfer-board";
import { WorkflowBuilder, type WorkflowModule, type WorkflowNode } from "@/registry/dahomey/ui/refined/workflow-builder";
import { ChipDiagram } from "@/registry/dahomey/ui/refined/chip-diagram";
import { DownloadProgress, type Download } from "@/registry/dahomey/ui/refined/download-progress";
import { EmptyState } from "@/registry/dahomey/ui/refined/empty-state";
import { EntryCard, EntrySearch, type Entry } from "@/registry/dahomey/ui/refined/entry-card";
import { MrrChart } from "@/registry/dahomey/ui/refined/mrr-chart";
import { NewBadge } from "@/registry/dahomey/ui/refined/new-badge";
import { OutlineText } from "@/registry/dahomey/ui/refined/outline-text";
import { ProgressReport } from "@/registry/dahomey/ui/refined/progress-report";
import { StoryTray, StoryViewer, type Story } from "@/registry/dahomey/ui/refined/stories";
import { TracePlayer } from "@/registry/dahomey/ui/refined/trace-player";
import { TrialExtension } from "@/registry/dahomey/ui/refined/trial-extension";

/** Room each demo of this file takes before it mounts, so the page does not jump. */
export const SCREEN_HEIGHT: Record<string, number> = {
  "new-badge": 260,
  "outline-text": 420,
  "download-progress": 380,
  "empty-state": 620,
  "chip-diagram": 360,
  "entry-card": 560,
  stories: 720,
  "trace-player": 470,
  "mrr-chart": 460,
  "trial-extension": 620,
  "progress-report": 720,
  "rooming-board": 640,
  "transfer-board": 560,
  "message-templates": 560,
  "email-composer": 640,
  "media-library": 680,
  "call-log": 620,
  "workflow-builder": 640,
  "contract-detail": 700,
  "ai-document-builder": 560,
};

/** A live demo of one of the details and app screens of the showcase family. */
export function ScreenDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "new-badge":
      return <NewBadgeDemo />;
    case "outline-text":
      return <OutlineDemo />;
    case "download-progress":
      return <DownloadDemo />;
    case "empty-state":
      return <EmptyDemo />;
    case "chip-diagram":
      return <ChipDemo />;
    case "entry-card":
      return <EntryDemo />;
    case "stories":
      return <StoriesDemo />;
    case "trace-player":
      return <TraceDemo />;
    case "mrr-chart":
      return <MrrDemo />;
    case "trial-extension":
      return <TrialDemo />;
    case "progress-report":
      return <ReportDemo />;
    case "rooming-board":
      return <RoomingDemo />;
    case "transfer-board":
      return <TransferDemo />;
    case "message-templates":
      return <TemplatesDemo />;
    case "email-composer":
      return <ComposerDemo />;
    case "media-library":
      return <MediaDemo />;
    case "call-log":
      return <CallDemo />;
    case "workflow-builder":
      return <WorkflowBuilderDemo />;
    case "contract-detail":
      return <ContractDemo />;
    case "ai-document-builder":
      return <AiDocDemo />;
    default:
      return null;
  }
}

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>
);

/* --------------------------------------------------------------- details */

function NewBadgeDemo() {
  const links = [
    { label: "Tableau de bord", until: null },
    { label: "Agenda partagé", until: "2099-01-01" },
    { label: "Factures", until: null },
    {
      label: "Automatisations",
      until: "2099-01-01",
      word: "Bêta",
      tone: "neutral" as const,
    },
    { label: "Ancienne nouveauté", until: "2020-01-01" },
  ];
  return (
    <Stage className="grid gap-6 sm:grid-cols-[240px_minmax(0,1fr)]">
      <nav aria-label="Démo du badge" className="rounded-lg bg-surface-1 p-2">
        <ul className="grid gap-px">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href="#badge"
                onClick={(e) => e.preventDefault()}
                className="flex h-9 items-center gap-2 rounded-md px-2.5 text-[13.5px] hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="flex-1 truncate">{l.label}</span>
                {l.until ? (
                  <NewBadge until={l.until} tone={l.tone} size="xs">
                    {l.word}
                  </NewBadge>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="grid content-center gap-3 text-[13px] text-muted-foreground">
        <p className="flex flex-wrap items-center gap-2 text-foreground">
          <span className="text-[17px] font-semibold tracking-[-0.02em]">Signature électronique</span>
          <NewBadge until="2099-01-01" />
        </p>
        <p>La dernière ligne avait un badge jusqu&apos;au 1er janvier 2020 : il s&apos;est retiré seul.</p>
      </div>
    </Stage>
  );
}

function OutlineDemo() {
  return (
    <Stage className="grid gap-6 overflow-hidden py-8 sm:py-10">
      <OutlineText as="p" className="text-[56px] sm:text-[96px]">
        Abomey
      </OutlineText>
      <OutlineText as="p" fill="scroll" stroke={1.25} ink="var(--primary)" className="text-[40px] sm:text-[64px]">
        Le geste juste
      </OutlineText>
      <a href="#outline" onClick={(e) => e.preventDefault()} className="justify-self-start rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <OutlineText as="span" fill="hover" className="text-[40px] sm:text-[64px]">
          Projets →
        </OutlineText>
      </a>
    </Stage>
  );
}

const FILES: Download[] = [
  {
    id: "a",
    name: "rapport-annuel-2026.pdf",
    size: 48_200_000,
    received: 9_400_000,
    rate: 2_100_000,
    state: "running",
  },
  {
    id: "b",
    name: "photos-chantier.zip",
    size: 312_000_000,
    received: 141_000_000,
    state: "paused",
  },
  {
    id: "c",
    name: "contrat-entretien.docx",
    size: 820_000,
    received: 820_000,
    state: "done",
  },
  {
    id: "d",
    name: "export-clients.csv",
    size: 2_400_000,
    received: 600_000,
    state: "failed",
    error: "Connexion perdue à 25 %",
  },
];

function DownloadDemo() {
  const [items, setItems] = React.useState(FILES);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setItems((list) =>
        list.map((d) => {
          if (d.state !== "running") return d;
          const rate = 1_600_000 + Math.round(Math.random() * 900_000);
          const received = Math.min(d.size, d.received + rate / 4);
          return received >= d.size ? { ...d, received, rate, state: "done" } : { ...d, received, rate };
        }),
      );
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  const set = (id: string, patch: Partial<Download>) => setItems((l) => l.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  return (
    <Stage>
      <DownloadProgress
        items={items}
        onPause={(id) => set(id, { state: "paused" })}
        onResume={(id) => set(id, { state: "running" })}
        onCancel={(id) => setItems((l) => l.filter((d) => d.id !== id))}
        onRetry={(id) => set(id, { state: "running", received: 0, error: undefined })}
        onOpen={() => {}}
      />
      <button
        type="button"
        onClick={() => setItems(FILES)}
        className="mt-3 rounded-md px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        Recommencer la démo
      </button>
    </Stage>
  );
}

function EmptyDemo() {
  return (
    <Stage className="grid gap-4 lg:grid-cols-2">
      <EmptyState
        figure={folder}
        className="bg-surface-1"
        title="Aucun document pour l'instant"
        description="Dépose tes premiers fichiers ici ou crée un dossier pour ranger ceux de l'équipe."
        primary={{ label: "Nouveau dossier", onClick: () => {} }}
        secondary={{ label: "Importer", onClick: () => {} }}
        shortcut="N"
      />
      <div className="grid gap-4">
        <EmptyState
          figure={paperMagnifier}
          layout="inline"
          size="sm"
          className="bg-surface-1"
          title="Aucun résultat pour « facture 2019 »"
          description="Vérifie l'orthographe ou cherche dans toutes les années."
          secondary={{ label: "Effacer la recherche", onClick: () => {} }}
        />
        <EmptyState figure={mailbox} layout="inline" size="sm" className="bg-surface-1" title="Boîte de réception vide" description="Les nouveaux messages arriveront ici." />
      </div>
    </Stage>
  );
}

function ChipDemo() {
  return (
    <Stage className="py-6">
      <ChipDiagram
        chip="Moteur"
        caption="v2 · 12 ms"
        inputs={["Formulaires", "Agenda", "Paiements", "Messagerie"]}
        outputs={["Factures", "Relances", "Tableau de bord"]}
        label="Le moteur reçoit les formulaires, l'agenda, les paiements et la messagerie, et produit les factures, les relances et le tableau de bord."
      />
    </Stage>
  );
}

const GLOSSARY: Entry[] = [
  {
    id: "filet",
    term: "Filet",
    pronunciation: "fi.lɛ",
    kind: "n. m.",
    senses: [
      {
        text: "Trait fin qui sépare, souligne ou encadre.",
        example: "Un filet d'un pixel sépare les colonnes du tableau.",
      },
      {
        text: "Bordure d'un cadre ou d'une carte, tracée sans ombre.",
        note: "Dahomey : 1 px, 12 % de la couleur du texte",
      },
    ],
    origin: "De fil : un trait aussi fin qu'un fil.",
    related: ["gouttiere", "chanfrein"],
  },
  {
    id: "chasse",
    term: "Chasse",
    pronunciation: "ʃas",
    kind: "n. f.",
    senses: [
      {
        text: "Largeur d'un caractère, espaces de part et d'autre comprises.",
        example: "Les chiffres tabulaires ont tous la même chasse.",
      },
    ],
    related: ["approche", "crenage"],
  },
  {
    id: "approche",
    term: "Approche",
    pronunciation: "a.pʁɔʃ",
    kind: "n. f.",
    senses: [
      {
        text: "Espace ajouté ou retiré entre toutes les lettres d'un mot ou d'un texte.",
        example: "Les capitales en mono gagnent une approche de 6 %.",
      },
    ],
    related: ["crenage", "chasse"],
  },
  {
    id: "crenage",
    term: "Crénage",
    pronunciation: "kʁe.naʒ",
    kind: "n. m.",
    senses: [
      {
        text: "Réglage de l'espace entre deux lettres précises, comme A et V.",
        example: "Sans crénage, « AV » laisse un trou.",
      },
    ],
    related: ["approche", "chasse"],
  },
  {
    id: "interlignage",
    term: "Interlignage",
    pronunciation: "ɛ̃.tɛʁ.li.ɲaʒ",
    kind: "n. m.",
    senses: [
      {
        text: "Distance entre les lignes de base de deux lignes de texte qui se suivent.",
        example: "Un interlignage de 1,5 fois le corps reste confortable.",
      },
    ],
    related: ["ligne-de-base"],
  },
  {
    id: "ligne-de-base",
    term: "Ligne de base",
    pronunciation: "liɲ də baz",
    kind: "n. f.",
    senses: [{ text: "Ligne invisible sur laquelle reposent les lettres." }],
    related: ["interlignage", "hauteur-x"],
  },
  {
    id: "hauteur-x",
    term: "Hauteur d'x",
    pronunciation: "o.tœʁ d‿iks",
    kind: "n. f.",
    senses: [
      {
        text: "Hauteur des minuscules sans hampe ni jambage, comme le x.",
        example: "Une grande hauteur d'x se lit mieux en petit corps.",
      },
    ],
    related: ["ligne-de-base"],
  },
  {
    id: "gouttiere",
    term: "Gouttière",
    pronunciation: "ɡu.tjɛʁ",
    kind: "n. f.",
    senses: [{ text: "Espace vertical entre deux colonnes d'une grille." }, { text: "Marge intérieure d'une double page, côté reliure." }],
    related: ["filet"],
  },
  {
    id: "empattement",
    term: "Empattement",
    pronunciation: "ɑ̃.pat.mɑ̃",
    kind: "n. m.",
    senses: [
      {
        text: "Petit trait qui termine les fûts d'une lettre.",
        example: "Une linéale est une police sans empattement.",
      },
    ],
    related: ["graisse"],
  },
  {
    id: "graisse",
    term: "Graisse",
    pronunciation: "ɡʁɛs",
    kind: "n. f.",
    senses: [
      {
        text: "Épaisseur du trait d'une police : maigre, normale, demi-grasse, grasse.",
        example: "Les titres prennent la graisse demi-grasse.",
      },
    ],
    related: ["empattement"],
  },
  {
    id: "chanfrein",
    term: "Chanfrein",
    pronunciation: "ʃɑ̃.fʁɛ̃",
    kind: "n. m.",
    senses: [
      {
        text: "Angle coupé en biais, à la place d'un coin droit ou arrondi.",
        example: "Le bouton d'appel porte un chanfrein en haut à droite.",
      },
    ],
    related: ["filet"],
  },
  {
    id: "veuve",
    term: "Ligne veuve",
    pronunciation: "liɲ vœv",
    kind: "n. f.",
    senses: [
      {
        text: "Dernière ligne d'un paragraphe rejetée seule en haut de la colonne suivante.",
      },
    ],
    related: ["orpheline"],
  },
  {
    id: "orpheline",
    term: "Ligne orpheline",
    pronunciation: "liɲ ɔʁ.fə.lin",
    kind: "n. f.",
    senses: [
      {
        text: "Première ligne d'un paragraphe laissée seule en bas d'une colonne.",
      },
    ],
    related: ["veuve"],
  },
];

function EntryDemo() {
  const [id, setId] = React.useState("filet");
  const entry = GLOSSARY.find((e) => e.id === id) ?? GLOSSARY[0];
  return (
    <Stage className="grid gap-4">
      <div className="max-w-[520px]">
        <EntrySearch entries={GLOSSARY} onSelect={setId} />
      </div>
      <EntryCard entry={entry} entries={GLOSSARY} onSelect={setId} focusOnChange />
    </Stage>
  );
}

const STORIES: Story[] = [
  {
    id: "lac",
    author: "Koffi Agbodjan",
    time: "il y a 2 h",
    slides: [
      {
        src: "/demo-media/photos/ganvie-pirogue.webp",
        alt: "Une pirogue chargée de bassines glisse entre les maisons sur pilotis de Ganvié.",
        caption: "Marché du matin sur le lac Nokoué.",
      },
      {
        src: "/demo-media/photos/ganvie-lac.webp",
        alt: "Le lac Nokoué, une pirogue à voile au loin derrière les herbes.",
        caption: "On repart vers la rive.",
      },
      {
        src: "/demo-media/photos/ganvie-maison.webp",
        alt: "Une maison en bois sur pilotis, toit de paille, au bord de l'eau.",
      },
    ],
  },
  {
    id: "tissage",
    author: "Awa Mensah",
    time: "il y a 5 h",
    slides: [
      {
        src: "/demo-media/photos/kente-metier.webp",
        alt: "Navettes de bois et bobines de fil jaune et violet sur un métier à tisser.",
        caption: "Au métier depuis l'aube.",
      },
      {
        src: "/demo-media/photos/kente-motifs.webp",
        alt: "Bande de kente aux chevrons jaunes, verts et bleus.",
        caption: "La bande est finie.",
      },
      {
        src: "/demo-media/photos/kente-tafi.webp",
        alt: "Des bandes de kente de toutes les couleurs alignées côte à côte.",
      },
    ],
  },
  {
    id: "ouidah",
    author: "Inès Dossou",
    time: "hier",
    slides: [
      {
        src: "/demo-media/photos/ouidah-fresque.webp",
        alt: "Une longue fresque colorée peinte sur un mur, à Ouidah.",
        caption: "Une fresque sur le chemin de la plage.",
      },
      {
        src: "/demo-media/photos/ouidah-tata.webp",
        alt: "Une case ronde blanche au toit de paille, sur la plage.",
      },
    ],
  },
  {
    id: "jardin",
    author: "Marc Houngbo",
    time: "hier",
    slides: [
      {
        src: "/demo-media/photos/abomey-bougainvillier.webp",
        alt: "Un bougainvillier en fleurs roses à Abomey.",
        caption: "Le bougainvillier de la cour.",
      },
      {
        src: "/demo-media/photos/pervenche.webp",
        alt: "Des pervenches roses parmi les feuilles.",
      },
    ],
  },
];

function StoriesDemo() {
  const [open, setOpen] = React.useState(0);
  const [seen, setSeen] = React.useState<Record<string, number>>({});
  const onSeen = React.useCallback((sid: string, slide: number) => setSeen((s) => ((s[sid] ?? 0) > slide ? s : { ...s, [sid]: slide + 1 })), []);
  return (
    <Stage className="grid justify-items-center gap-4">
      <div className="grid w-full max-w-[560px] justify-items-center gap-2 text-center">
        <StoryTray stories={STORIES} seen={seen} onOpen={setOpen} className="max-w-full" />
        <p className="max-w-[52ch] text-[12.5px] text-muted-foreground">
          Touche à droite pour avancer, à gauche pour reculer, garde le doigt posé pour mettre en pause, glisse vers le bas pour fermer. Au clavier : flèches, Espace, Échap.
        </p>
      </div>
      <StoryViewer key={open} stories={STORIES} initialStory={open} onSeen={onSeen} onClose={() => setOpen(0)} />
    </Stage>
  );
}

/* ---------------------------------------------------------------- écrans */

function TraceDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <TracePlayer
        title="Répondre à une demande de devis"
        steps={[
          {
            id: "1",
            kind: "guard",
            title: "Vérifier la demande",
            detail: "règles d'usage",
            start: 0,
            duration: 180,
            input: "« Il me faut un devis pour 40 chaises et 6 tables, livrées à Porto-Novo. »",
            output: "Demande conforme",
          },
          {
            id: "2",
            kind: "model",
            title: "Comprendre la demande",
            detail: "modèle rapide",
            start: 180,
            duration: 900,
            tokens: 1240,
            input: "Demande du client + catalogue",
            output: "Articles : chaise ×40, table ×6\nLivraison : Porto-Novo",
          },
          {
            id: "3",
            kind: "retrieval",
            title: "Trouver les articles",
            detail: "catalogue.search",
            start: 1080,
            duration: 520,
            depth: 1,
            input: "chaise, table",
            output: "CH-12 Chaise empilable · 18 000 F\nTB-04 Table 6 places · 95 000 F",
          },
          {
            id: "4",
            kind: "tool",
            title: "Calculer la livraison",
            detail: "transport.quote",
            start: 1600,
            duration: 640,
            depth: 1,
            input: "Cotonou → Porto-Novo, 46 articles",
            output: "35 000 F, sous 3 jours",
          },
          {
            id: "5",
            kind: "tool",
            title: "Vérifier le stock",
            detail: "stock.check",
            start: 1600,
            duration: 380,
            depth: 1,
            input: "CH-12 ×40, TB-04 ×6",
            output: "CH-12 : 52 en stock\nTB-04 : 6 en stock",
          },
          {
            id: "6",
            kind: "model",
            title: "Rédiger le devis",
            detail: "modèle précis",
            start: 2240,
            duration: 1500,
            tokens: 2210,
            input: "Articles, prix, livraison",
            output: "Devis D-2026-118 : 1 325 000 F TTC",
          },
          {
            id: "7",
            kind: "output",
            title: "Envoyer au client",
            detail: "mail.send",
            start: 3740,
            duration: 260,
            input: "D-2026-118.pdf",
            output: "Envoyé à achats@lycee-behanzin.bj",
          },
        ]}
      />
    </Stage>
  );
}

function MrrDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <MrrChart
        start={1_840_000}
        months={[
          {
            month: "Janv.",
            added: 220_000,
            expansion: 40_000,
            contraction: 18_000,
            churned: 60_000,
          },
          {
            month: "Févr.",
            added: 260_000,
            expansion: 52_000,
            contraction: 10_000,
            churned: 44_000,
          },
          {
            month: "Mars",
            added: 180_000,
            expansion: 64_000,
            contraction: 22_000,
            churned: 90_000,
          },
          {
            month: "Avr.",
            added: 310_000,
            expansion: 48_000,
            contraction: 14_000,
            churned: 38_000,
          },
          {
            month: "Mai",
            added: 290_000,
            expansion: 70_000,
            contraction: 26_000,
            churned: 52_000,
          },
          {
            month: "Juin",
            added: 240_000,
            expansion: 36_000,
            contraction: 30_000,
            churned: 120_000,
          },
          {
            month: "Juil.",
            added: 350_000,
            expansion: 82_000,
            contraction: 12_000,
            churned: 46_000,
          },
          {
            month: "Août",
            added: 200_000,
            expansion: 40_000,
            contraction: 16_000,
            churned: 58_000,
          },
          {
            month: "Sept.",
            added: 380_000,
            expansion: 90_000,
            contraction: 20_000,
            churned: 64_000,
          },
          {
            month: "Oct.",
            added: 420_000,
            expansion: 76_000,
            contraction: 28_000,
            churned: 50_000,
          },
          {
            month: "Nov.",
            added: 360_000,
            expansion: 104_000,
            contraction: 18_000,
            churned: 72_000,
          },
          {
            month: "Déc.",
            added: 450_000,
            expansion: 96_000,
            contraction: 24_000,
            churned: 60_000,
          },
        ]}
      />
    </Stage>
  );
}

function TrialDemo() {
  return (
    <Stage className="grid justify-items-center">
      <TrialExtension
        account="Atelier Nima"
        plan="Essai · Offre Équipe, 6 sièges"
        endsAt="2026-12-21T18:00:00"
        now="2026-12-18T10:00:00"
        maxExtraDays={30}
        history={[
          {
            days: 7,
            reason: "Démo à l'équipe reportée",
            at: "2 déc.",
            by: "Inès Dossou",
          },
        ]}
      />
    </Stage>
  );
}

function ReportDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <ProgressReport
        pupil="Awa Mensah"
        group="4e B"
        period="2e trimestre 2026-2027"
        subjects={[
          {
            name: "Mathématiques",
            scores: [11, 12.5, 14.5],
            average: 11.8,
            comment: "Des progrès nets en géométrie ; soigner la rédaction.",
            skills: [
              { name: "Calcul mental", level: 0.8 },
              { name: "Géométrie", level: 0.7 },
            ],
          },
          {
            name: "Français",
            scores: [13, 13.5, 13],
            average: 12.4,
            comment: "Lectures riches, expression écrite solide.",
            skills: [{ name: "Expression écrite", level: 0.85 }],
          },
          {
            name: "Anglais",
            scores: [15, 14, 15.5],
            average: 12.9,
            skills: [{ name: "Oral", level: 0.9 }],
          },
          {
            name: "Sciences de la vie et de la Terre",
            scores: [12, 11, 10.5],
            average: 11.6,
            comment: "Le travail personnel doit reprendre.",
            skills: [{ name: "Démarche d'enquête", level: 0.45 }],
          },
          {
            name: "Histoire-géographie",
            scores: [14, 15, 15],
            average: 12.1,
            skills: [{ name: "Lecture de cartes", level: 0.75 }],
          },
          {
            name: "Physique-chimie",
            scores: [10, 11.5, 12],
            average: 11,
            skills: [{ name: "Mesure", level: 0.5 }],
          },
        ]}
        attendance={{ absences: 0, late: 1 }}
        note="Un trimestre sérieux et en progrès. Continue ainsi, en gardant l'effort en sciences de la vie."
        signedBy="M. Houngbo, professeur principal"
      />
    </Stage>
  );
}

function RoomingDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <RoomingBoard
        guests={[
          { id: "g1", name: "Awa Mensah", group: "Délégation de Lomé" },
          { id: "g2", name: "Koffi Agbodjan", group: "Délégation de Lomé" },
          { id: "g3", name: "Inès Dossou", group: "Délégation de Dakar", note: "rez-de-chaussée" },
          { id: "g4", name: "Marc Houngbo", group: "Organisation" },
          { id: "g5", name: "Fatou Diallo", group: "Délégation de Dakar" },
          { id: "g6", name: "Yao Kouassi", group: "Délégation d'Abidjan" },
          { id: "g7", name: "Aminata Traoré", group: "Délégation d'Abidjan" },
        ]}
        rooms={[
          { id: "r101", name: "Chambre 101", beds: 2, where: "Rez-de-chaussée" },
          { id: "r102", name: "Chambre 102", beds: 1, where: "Rez-de-chaussée" },
          { id: "r201", name: "Chambre 201", beds: 2, where: "1er étage" },
          { id: "r202", name: "Chambre 202", beds: 3, where: "1er étage" },
        ]}
        defaultValue={{ r101: ["g3"], r201: ["g1", "g2"] }}
      />
    </Stage>
  );
}

function TransferDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <TransferBoard
        place="Aéroport de Cotonou · arrivées du 12 mars"
        arrivals={[
          { id: "a1", name: "Fatou Diallo", at: 7 * 60 + 10, flight: "HF 512" },
          { id: "a2", name: "Inès Dossou", at: 7 * 60 + 25, flight: "HF 512" },
          { id: "a3", name: "Yao Kouassi", at: 7 * 60 + 55, flight: "KP 31" },
          { id: "a4", name: "Aminata Traoré", at: 8 * 60 + 5, flight: "KP 31" },
          { id: "a5", name: "Ousmane Ba", at: 11 * 60 + 40, flight: "AT 571" },
          { id: "a6", name: "Awa Mensah", at: 13 * 60 + 15, flight: "ASKY 7" },
          { id: "a7", name: "Koffi Agbodjan", at: 13 * 60 + 15, flight: "ASKY 7" },
          { id: "a8", name: "Nadia Soglo", at: 13 * 60 + 50, flight: "ET 935" },
          { id: "a9", name: "Paul Ahouandjinou", at: 18 * 60 + 30, flight: "AF 764" },
          { id: "a10", name: "Claire Adjovi", at: 18 * 60 + 30, flight: "AF 764" },
          { id: "a11", name: "Jean Zinsou", at: 21 * 60 + 5, flight: "SN 337" },
        ]}
      />
    </Stage>
  );
}

const VARIABLES = [
  { key: "prenom", label: "Prénom", sample: "Awa" },
  { key: "formation", label: "Formation", sample: "Gestion de projet" },
  { key: "date", label: "Date", sample: "12 mars" },
  { key: "lien", label: "Lien", sample: "https://exemple.bj/s/8kq2" },
];

function TemplatesDemo() {
  const [templates, setTemplates] = React.useState<MessageTemplate[]>([
    {
      id: "t1",
      name: "Confirmation d'inscription",
      channel: "email",
      subject: "Ton inscription à {{formation}} est confirmée",
      body: "Bonjour {{prenom}},\n\nTa place pour « {{formation}} » le {{date}} est réservée. Tout le programme est ici : {{lien}}\n\nÀ très vite,\nL'équipe",
      updated: "il y a 2 j",
    },
    {
      id: "t2",
      name: "Rappel la veille",
      channel: "sms",
      body: "Bonjour {{prenom}}, rappel : {{formation}} demain, {{date}}, à 9 h. Le lien de connexion : {{lien}}",
      updated: "il y a 5 j",
    },
    {
      id: "t3",
      name: "Relance du paiement",
      channel: "email",
      subject: "Ton paiement pour {{formation}}",
      body: "Bonjour {{prenom}},\n\nNous n'avons pas encore reçu ton règlement. Tu peux payer en ligne : {{lien}}\n\nMerci,\n{{signature}}",
      updated: "le 2 déc.",
    },
  ]);
  return (
    <Stage className="p-3 sm:p-5">
      <MessageTemplates templates={templates} onChange={setTemplates} variables={VARIABLES} />
    </Stage>
  );
}

function ComposerDemo() {
  return (
    <Stage className="@container p-3 sm:p-5">
      <div className="grid gap-4 @[880px]:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <EmailComposer
          defaultTo={["awa.mensah@exemple.bj"]}
          defaultTemplate="t1"
          values={{ prenom: "Awa", formation: "Gestion de projet", date: "12 mars", lien: "https://exemple.bj/s/8kq2" }}
          templates={[
            {
              id: "t1",
              name: "Confirmation d'inscription",
              subject: "Ton inscription à {{formation}} est confirmée",
              body: "Bonjour {{prenom}},\n\nTa place pour « {{formation}} » le {{date}} est réservée. Tout le programme est ici : {{lien}}\n\nÀ très vite,\nL'équipe",
            },
            {
              id: "t2",
              name: "Relance du paiement",
              subject: "Ton paiement pour {{formation}}",
              body: "Bonjour {{prenom}},\n\nNous n'avons pas encore reçu ton règlement. Tu peux payer en ligne : {{lien}}",
            },
          ]}
          attachments={[{ name: "programme-gestion-de-projet.pdf", size: 1_240_000 }]}
          onAttach={() => [{ name: "convention-de-formation.pdf", size: 386_000 }]}
          onSend={() => new Promise((r) => setTimeout(r, 700))}
        />
        <EmailHistory
          items={[
            { id: "h1", to: "koffi@exemple.bj", subject: "Ton inscription est confirmée", at: "09:42", status: "clicked" },
            { id: "h2", to: "ines.dossou@exemple.bj", subject: "Rappel : demain à 9 h", at: "hier", status: "opened" },
            { id: "h3", to: "marc@exemple.bj", subject: "Ton paiement pour la formation", at: "hier", status: "sent" },
            { id: "h4", to: "contact@ancien-domaine.bj", subject: "Ton inscription est confirmée", at: "lun.", status: "bounced" },
            { id: "h5", to: "fatou@exemple.sn", subject: "Programme de mars", at: "lun. 8 h", status: "scheduled" },
          ]}
        />
      </div>
    </Stage>
  );
}

const MEDIA: MediaItem[] = [
  {
    id: "m1",
    name: "ganvie-pirogue.webp",
    kind: "image",
    src: "/demo-media/photos/ganvie-pirogue.webp",
    alt: "Une pirogue chargée de bassines entre les maisons sur pilotis.",
    size: 182_000,
    width: 1280,
    height: 720,
    added: "12 mars",
  },
  {
    id: "m2",
    name: "kente-motifs.webp",
    kind: "image",
    src: "/demo-media/photos/kente-motifs.webp",
    alt: "Bande de kente aux chevrons jaunes, verts et bleus.",
    size: 236_000,
    width: 960,
    height: 1280,
    added: "12 mars",
  },
  { id: "m3", name: "ouidah-fresque.webp", kind: "image", src: "/demo-media/photos/ouidah-fresque.webp", size: 204_000, width: 1280, height: 960, added: "10 mars" },
  {
    id: "m4",
    name: "cotonou-plage.webp",
    kind: "image",
    src: "/demo-media/photos/cotonou-plage.webp",
    alt: "La plage de Cotonou, quelques promeneurs au loin.",
    size: 98_000,
    width: 1280,
    height: 762,
    added: "8 mars",
  },
  { id: "m5", name: "visite-ganvie.mp4", kind: "video", size: 18_400_000, width: 1920, height: 1080, added: "8 mars" },
  {
    id: "m6",
    name: "kente-metier.webp",
    kind: "image",
    src: "/demo-media/photos/kente-metier.webp",
    alt: "Navettes et bobines de fil sur un métier à tisser.",
    size: 211_000,
    width: 1280,
    height: 960,
    added: "6 mars",
  },
  { id: "m7", name: "programme-mars.pdf", kind: "document", size: 1_240_000, added: "4 mars" },
  {
    id: "m8",
    name: "ouidah-tata.webp",
    kind: "image",
    src: "/demo-media/photos/ouidah-tata.webp",
    alt: "Une case ronde blanche au toit de paille sur la plage.",
    size: 120_000,
    width: 1280,
    height: 719,
    added: "2 mars",
  },
];

function MediaDemo() {
  const [items, setItems] = React.useState(MEDIA);
  const [uploads, setUploads] = React.useState<MediaUpload[]>([{ id: "u1", name: "abomey-bougainvillier.webp", progress: 0.35 }]);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setUploads((list) => list.map((u) => ({ ...u, progress: u.progress >= 1 ? 1 : Math.min(1, u.progress + 0.04) })));
    }, 200);
    return () => window.clearInterval(id);
  }, []);
  React.useEffect(() => {
    const finished = uploads.filter((u) => u.progress >= 1);
    if (!finished.length) return;
    setUploads((l) => l.filter((u) => u.progress < 1));
    setItems((l) => [
      ...finished.map((u) => ({
        id: u.id,
        name: u.name,
        kind: "image" as const,
        src: "/demo-media/photos/abomey-bougainvillier.webp",
        size: 164_000,
        width: 720,
        height: 1280,
        added: "à l'instant",
      })),
      ...l,
    ]);
  }, [uploads]);
  return (
    <Stage className="p-3 sm:p-5">
      <MediaLibrary
        items={items}
        uploads={uploads}
        onUpload={(files) => setUploads((l) => [...l, ...files.map((f, i) => ({ id: `u${Date.now()}${i}`, name: f.name, progress: 0 }))])}
        onAltChange={(id, alt) => setItems((l) => l.map((m) => (m.id === id ? { ...m, alt } : m)))}
        onInsert={() => {}}
      />
    </Stage>
  );
}

const CALLS: Call[] = [
  {
    id: "c1",
    contact: "Inès Dossou",
    number: "+229 01 97 00 00 12",
    direction: "in",
    when: "09:42",
    duration: 96,
    outcome: "RDV pris",
    summary: "Demande un rendez-vous pour une coupe et un soin jeudi. Créneau de 15 h retenu, rappel par SMS la veille.",
    transcript: [
      { at: 0, speaker: "agent", text: "Bonjour, salon Nima, je vous écoute." },
      { at: 4, speaker: "caller", text: "Bonjour, je voudrais un rendez-vous pour une coupe et un soin, jeudi si possible." },
      { at: 12, speaker: "agent", text: "Jeudi, il me reste 10 h 30 ou 15 h. Lequel vous arrange ?" },
      { at: 20, speaker: "caller", text: "15 h, c'est parfait." },
      { at: 25, speaker: "agent", text: "C'est noté : jeudi à 15 h, coupe et soin, environ une heure et demie. À quel nom ?" },
      { at: 34, speaker: "caller", text: "Inès Dossou." },
      { at: 38, speaker: "agent", text: "Merci madame Dossou. Vous recevrez un SMS de rappel mercredi soir. Autre chose ?" },
      { at: 48, speaker: "caller", text: "Est-ce que je peux payer par mobile money ?" },
      { at: 53, speaker: "agent", text: "Oui, sur place, par mobile money ou en espèces." },
      { at: 60, speaker: "caller", text: "Très bien, merci beaucoup." },
      { at: 63, speaker: "agent", text: "Avec plaisir, à jeudi !" },
    ],
  },
  { id: "c2", contact: "Marc Houngbo", number: "+229 01 66 00 00 48", direction: "missed", when: "09:15", duration: 0, outcome: "À rappeler" },
  {
    id: "c3",
    contact: "Awa Mensah",
    number: "+228 90 00 00 31",
    direction: "out",
    when: "hier",
    duration: 42,
    outcome: "Confirmé",
    summary: "Rappel de confirmation pour samedi 11 h : confirmé.",
    transcript: [
      { at: 0, speaker: "agent", text: "Bonjour Awa, c'est le salon Nima. Je vous appelle pour confirmer samedi à 11 h." },
      { at: 8, speaker: "caller", text: "Oui, c'est bon pour moi, je serai là." },
      { at: 13, speaker: "agent", text: "Parfait, à samedi !" },
    ],
  },
  {
    id: "c4",
    contact: "Koffi Agbodjan",
    number: "+229 01 61 00 00 07",
    direction: "in",
    when: "hier",
    duration: 28,
    outcome: "Renseignement",
    summary: "Demande les horaires du dimanche : fermé.",
  },
];

function CallDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <CallLog calls={CALLS} agentName="Assistante" />
    </Stage>
  );
}

const MODULES: WorkflowModule[] = [
  {
    id: "on-signup",
    category: "Déclencheurs",
    title: "Nouvelle inscription",
    description: "Quand quelqu'un s'inscrit à une session",
    trigger: true,
    fields: [{ key: "session", label: "Session", type: "select", options: ["Toutes", "Gestion de projet", "Comptabilité"] }],
  },
  {
    id: "wait",
    category: "Logique",
    title: "Attendre",
    description: "Un délai avant l'étape suivante",
    fields: [{ key: "days", label: "Jours", type: "number", placeholder: "2" }],
  },
  {
    id: "if",
    category: "Logique",
    title: "Condition",
    description: "Continuer seulement si…",
    fields: [{ key: "rule", label: "Règle", type: "select", options: ["Paiement reçu", "Paiement en attente", "Convention signée"] }],
  },
  {
    id: "email",
    category: "Messages",
    title: "Envoyer un e-mail",
    description: "Depuis un modèle",
    fields: [{ key: "template", label: "Modèle", type: "select", options: ["Confirmation d'inscription", "Relance du paiement"] }],
  },
  { id: "sms", category: "Messages", title: "Envoyer un SMS", fields: [{ key: "text", label: "Texte", type: "text", placeholder: "Bonjour {{prenom}}…" }] },
  {
    id: "task",
    category: "Équipe",
    title: "Créer une tâche",
    description: "Pour un membre de l'équipe",
    fields: [
      { key: "who", label: "Pour", type: "select", options: ["Inès Dossou", "Marc Houngbo"] },
      { key: "title", label: "Titre", type: "text" },
    ],
  },
  { id: "doc", category: "Documents", title: "Générer la convention", description: "PDF prêt à signer", fields: [] },
];

function WorkflowBuilderDemo() {
  const [nodes, setNodes] = React.useState<WorkflowNode[]>([
    { id: "n1", module: "on-signup", config: { session: "Toutes" } },
    { id: "n2", module: "email", config: { template: "Confirmation d'inscription" } },
    { id: "n3", module: "doc", config: {} },
    { id: "n4", module: "wait", config: { days: "2" } },
    { id: "n5", module: "if", config: {} },
    { id: "n6", module: "task", config: { who: "Marc Houngbo" } },
  ]);
  return (
    <Stage className="p-3 sm:p-5">
      <WorkflowBuilder modules={MODULES} nodes={nodes} onChange={setNodes} />
    </Stage>
  );
}

function ContractDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <ContractDetail
        now="2026-12-18"
        contract={{
          number: "CT-2026-014",
          client: "Hôtel du Lac",
          site: "Cotonou, Haie Vive",
          subject: "Climatisation, 6 unités murales",
          start: "2026-02-01",
          end: "2027-01-31",
          noticeDays: 30,
          autoRenew: true,
          price: 18_000,
          period: "month",
          services: [
            { label: "Nettoyage des filtres à chaque visite", included: true },
            { label: "Contrôle de la charge de gaz", included: true },
            { label: "Dépannage sous 48 h", included: true },
            { label: "Pièces détachées", included: false },
          ],
          visits: [
            { date: "2026-02-12", label: "Mise en service et relevés", status: "done", by: "Marc H." },
            { date: "2026-05-14", label: "Visite de printemps", status: "done", by: "Marc H." },
            { date: "2026-08-20", label: "Visite d'été", status: "done", by: "Yao K." },
            { date: "2026-11-19", label: "Visite d'automne", status: "late" },
            { date: "2027-01-21", label: "Bilan annuel", status: "planned" },
          ],
        }}
        onRenew={() => {}}
        onSchedule={() => {}}
        onTerminate={() => {}}
      />
    </Stage>
  );
}

function AiDocDemo() {
  return (
    <Stage className="p-3 sm:p-5">
      <AiDocumentBuilder
        prompt="Un devis pour le lycée Béhanzin : 40 chaises empilables, 6 tables de 6 places, livraison à Porto-Novo et montage."
        steps={["Lire la demande", "Trouver les articles", "Ajouter livraison et montage", "Calculer les totaux"]}
        document={{
          kind: "Devis",
          number: "D-2026-118",
          client: "Lycée Béhanzin, Porto-Novo",
          taxRate: 0.18,
          lines: [
            { label: "Chaise empilable, assise bois", quantity: 40, unit: 2_750 },
            { label: "Table 6 places, plateau stratifié", quantity: 6, unit: 14_500 },
            { label: "Livraison Cotonou → Porto-Novo", quantity: 1, unit: 5_400 },
            { label: "Montage sur place (demi-journée)", quantity: 1, unit: 9_000 },
          ],
          note: "Valable 30 jours. Livraison sous 3 jours ouvrés après acceptation.",
        }}
        onRefine={() => {}}
      />
    </Stage>
  );
}
