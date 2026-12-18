"use client";

/*
 * Demos of the showcase family's app screens, page sections and effects (the second set). Kept
 * apart from refined-demos.tsx so each set reads on its own; RefinedDemo routes here.
 */
import * as React from "react";
import { BellRing, CalendarClock, CreditCard, FileSignature, Mail, MessageSquareText, Receipt, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { BounceLoader } from "@/registry/dahomey/ui/refined/bounce-loader";
import { ConnectorBeams } from "@/registry/dahomey/ui/refined/connector-beams";
import { DirectorySearch } from "@/registry/dahomey/ui/refined/directory-search";
import { DocumentRegistry } from "@/registry/dahomey/ui/refined/document-registry";
import { EInvoiceViewer } from "@/registry/dahomey/ui/refined/einvoice-viewer";
import { EventTimeline, type TimelineEvent } from "@/registry/dahomey/ui/refined/event-timeline";
import { FactGrid } from "@/registry/dahomey/ui/refined/fact-grid";
import { FeatureCarousel } from "@/registry/dahomey/ui/refined/feature-carousel";
import { FileGallery } from "@/registry/dahomey/ui/refined/file-preview";
import { HeroKenBurns } from "@/registry/dahomey/ui/refined/hero-kenburns";
import { IdBadge, IdBadgeDrop } from "@/registry/dahomey/ui/refined/id-badge";
import { ImageAnnotations } from "@/registry/dahomey/ui/refined/image-annotations";
import { InvoiceHistory } from "@/registry/dahomey/ui/refined/invoice-history";
import { LegalPage } from "@/registry/dahomey/ui/refined/legal-page";
import { MockupInvoice } from "@/registry/dahomey/ui/refined/mockup-invoice";
import { MockupPipeline } from "@/registry/dahomey/ui/refined/mockup-pipeline";
import { MockupWorkflow } from "@/registry/dahomey/ui/refined/mockup-workflow";
import { PaymentFailure } from "@/registry/dahomey/ui/refined/payment-failure";
import { ReviewBoard } from "@/registry/dahomey/ui/refined/review-board";
import { SupportLauncher, type SupportMessage } from "@/registry/dahomey/ui/refined/support-launcher";
import { TextOutlineReveal } from "@/registry/dahomey/ui/refined/text-outline-reveal";
import { UnitPriceCard } from "@/registry/dahomey/ui/refined/unit-price-card";
import { VoicePicker } from "@/registry/dahomey/ui/refined/voice-picker";
import { Initials } from "@/registry/dahomey/ui/refined/refined-ui";

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;

/** A fixed « now » for the demos, so dates read the same on every visit. */
const NOW = new Date("2026-12-18T10:30:00");
const PHOTO = "/demo-media/photos";

/** Room each demo takes before it mounts. */
export const SCREEN_HEIGHTS: Record<string, number> = {
  "unit-price-card": 640,
  "legal-page": 620,
  "feature-carousel": 520,
  "hero-kenburns": 600,
  "fact-grid": 520,
  "id-badge": 520,
  "text-outline-reveal": 280,
  "connector-beams": 440,
  "bounce-loader": 260,
  "event-timeline": 620,
  "directory-search": 620,
  "einvoice-viewer": 760,
  "invoice-history": 560,
  "payment-failure": 520,
  "file-preview": 420,
  "support-launcher": 660,
  "review-board": 520,
  "voice-picker": 320,
  "image-annotations": 620,
  "document-registry": 620,
};

/** The demo of one item of the second set, or null when the slug is not one of them. */
export function ScreenDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "unit-price-card":
      return <UnitPriceDemo />;
    case "legal-page":
      return <LegalDemo />;
    case "feature-carousel":
      return <FeatureCarouselDemo />;
    case "hero-kenburns":
      return <HeroKenBurnsDemo />;
    case "fact-grid":
      return <FactGridDemo />;
    case "id-badge":
      return <IdBadgeDemo />;
    case "text-outline-reveal":
      return <TextOutlineDemo />;
    case "connector-beams":
      return <ConnectorDemo />;
    case "bounce-loader":
      return <BounceDemo />;
    case "event-timeline":
      return <TimelineDemo />;
    case "directory-search":
      return <DirectoryDemo />;
    case "einvoice-viewer":
      return <EInvoiceDemo />;
    case "invoice-history":
      return <InvoiceHistoryDemo />;
    case "payment-failure":
      return <PaymentFailureDemo />;
    case "file-preview":
      return <FilePreviewDemo />;
    case "support-launcher":
      return <SupportDemo />;
    case "review-board":
      return <ReviewDemo />;
    case "voice-picker":
      return <VoiceDemo />;
    case "image-annotations":
      return <AnnotationsDemo />;
    case "document-registry":
      return <RegistryDemo />;
    default:
      return null;
  }
}

/* --------------------------------------------------------- page sections */

function UnitPriceDemo() {
  return (
    <Stage className="grid place-items-center py-8">
      <UnitPriceCard
        className="w-full max-w-[440px]"
        unit={{ one: "agent", many: "agents" }}
        prices={{ monthly: 4900, annual: 49000 }}
        defaultQuantity={3}
        badge="Le plus choisi"
        includes={["Répond au téléphone jour et nuit, en français et en anglais", "Prend les rendez-vous dans ton agenda", "Envoie le compte rendu de chaque appel", "Passe la main à un humain quand il le faut"]}
        action={{ label: "Essayer 14 jours", href: "#essai" }}
      />
    </Stage>
  );
}

function LegalDemo() {
  return (
    <Stage className="max-h-[620px] overflow-y-auto">
      <LegalPage
        updateHash={false}
        title="Conditions générales d'utilisation"
        updatedAt="2026-11-04"
        readingMinutes={6}
        intro={<p>Ces conditions encadrent l&apos;usage de l&apos;atelier en ligne. Elles sont écrites pour être lues : chaque section dit ce qui est attendu de toi et ce que nous nous engageons à faire.</p>}
        sections={[
          {
            id: "cgu-objet",
            title: "Objet du service",
            content: (
              <>
                <p>L&apos;atelier permet de créer, de vendre et de suivre des formations. Le service est fourni tel qu&apos;il est décrit sur la page des offres au jour de ta souscription.</p>
                <p>Nous pouvons faire évoluer le service ; une évolution qui retire une fonction que tu utilises est annoncée au moins trente jours à l&apos;avance.</p>
              </>
            ),
          },
          {
            id: "cgu-compte",
            title: "Ton compte",
            content: (
              <>
                <p>Tu es responsable des accès que tu crées. Nous te conseillons :</p>
                <ul>
                  <li>un mot de passe propre à ce service, ou la connexion par lien ;</li>
                  <li>la double authentification pour les administrateurs ;</li>
                  <li>de retirer sans attendre les accès des personnes qui partent.</li>
                </ul>
              </>
            ),
          },
          {
            id: "cgu-donnees",
            title: "Données et confidentialité",
            content: (
              <p>
                Tes données restent les tiennes. Nous les hébergeons dans l&apos;Union européenne et ne les vendons à personne. Le détail figure dans la <a href="#confidentialite">politique de confidentialité</a>.
              </p>
            ),
          },
          { id: "cgu-paiement", title: "Prix et paiement", content: <p>Les prix sont indiqués hors taxes. L&apos;abonnement est payable d&apos;avance, au mois ou à l&apos;année ; une année payée d&apos;avance est remboursée au prorata si nous mettons fin au service.</p> },
          { id: "cgu-fin", title: "Résiliation", content: <p>Tu peux résilier à tout moment depuis les réglages. Tes données restent exportables pendant <strong>soixante jours</strong> après la fin de l&apos;abonnement, puis elles sont supprimées.</p> },
        ]}
      />
    </Stage>
  );
}

const MediaPad = ({ children }: { children: React.ReactNode }) => <div className="grid size-full place-items-center p-3 sm:p-6">{children}</div>;

function FeatureCarouselDemo() {
  return (
    <Stage>
      <FeatureCarousel
        features={[
          {
            id: "pipeline",
            title: "Suivre chaque affaire",
            description: "Les affaires avancent de colonne en colonne ; les totaux se mettent à jour d'eux-mêmes.",
            meta: "Ventes",
            media: (
              <MediaPad>
                <MockupPipeline
                  className="w-full"
                  stages={[
                    { id: "lead", title: "À traiter" },
                    { id: "talk", title: "En discussion" },
                    { id: "won", title: "Gagnée" },
                  ]}
                  deals={[
                    { id: "a", name: "Coopérative Agbo", amount: 420000, stage: "lead", owner: "Koffi Agbodjan" },
                    { id: "b", name: "Studio Lumière", amount: 180000, stage: "talk", owner: "Inès Dossou" },
                    { id: "c", name: "Hôtel du Lac", amount: 310000, stage: "won", owner: "Awa Mensah" },
                  ]}
                  moves={[
                    { id: "a", to: "talk" },
                    { id: "b", to: "won" },
                  ]}
                />
              </MediaPad>
            ),
          },
          {
            id: "invoice",
            title: "Facturer sans ressaisie",
            description: "La facture part du devis accepté, s'envoie, et se marque payée au virement reçu.",
            meta: "Finance",
            media: (
              <MediaPad>
                <MockupInvoice
                  className="w-full"
                  number="F-2026-118"
                  client={{ name: "Pharmacie du Port", address: "Bd de la Marina, Cotonou" }}
                  lines={[
                    { label: "Formation à l'accueil", quantity: 2, unit: 65000 },
                    { label: "Supports imprimés", quantity: 12, unit: 1500 },
                  ]}
                />
              </MediaPad>
            ),
          },
          {
            id: "workflow",
            title: "Automatiser les relances",
            description: "Une échéance passée déclenche la relance, puis prévient la bonne personne.",
            meta: "Automatisations",
            media: (
              <MediaPad>
                <MockupWorkflow
                  className="w-full"
                  name="Relance d'une facture impayée"
                  nodes={[
                    { kind: "Déclencheur", title: "Échéance dépassée", detail: "Chaque matin à 8 h", log: "F-2026-104 en retard" },
                    { kind: "Action", title: "Envoyer la relance", detail: "Modèle « Relance courtoise »", log: "E-mail envoyé" },
                    { kind: "Action", title: "Prévenir le responsable", detail: "Notification", log: "Awa Mensah prévenue" },
                  ]}
                />
              </MediaPad>
            ),
          },
        ]}
      />
    </Stage>
  );
}

function HeroKenBurnsDemo() {
  return (
    <HeroKenBurns
      className="min-h-[600px]"
      eyebrow="Circuits au Bénin"
      title="Le lac, la côte et les ateliers, à ton rythme"
      description="Des séjours de trois à dix jours avec des guides du pays, des nuits chez l'habitant et des trajets courts."
      actions={
        <>
          <a href="#circuits" className="flex h-10 items-center rounded-lg bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:opacity-90">
            Voir les circuits
          </a>
          <a href="#contact" className="flex h-10 items-center rounded-lg bg-[var(--surface-2)] px-4 text-[14px] font-medium hover:bg-[var(--surface-3)]">
            Parler à un guide
          </a>
        </>
      }
      stats={[
        { value: "14", label: "circuits" },
        { value: "3 à 10", label: "jours" },
        { value: "4,9", label: "note des voyageurs" },
      ]}
      slides={[
        { src: `${PHOTO}/ganvie-lac.webp`, alt: "Maisons sur pilotis au bord du lac à Ganvié", caption: "Ganvié, lac Nokoué", credit: "Fermi12, CC0" },
        { src: `${PHOTO}/ouidah-tata.webp`, alt: "Une maison tata sur la plage de Ouidah", caption: "Plage de Ouidah", credit: "Borisghost, CC0" },
        { src: `${PHOTO}/kente-metier.webp`, alt: "Un tisserand à son métier, une bande de kente en cours", caption: "Atelier de tissage", credit: "Warmglow, CC0" },
        { src: `${PHOTO}/cotonou-plage.webp`, alt: "Sable et vague sur la plage de Cotonou", caption: "Cotonou, la côte", credit: "MathieuC26, CC0" },
      ]}
    />
  );
}

function FactGridDemo() {
  return (
    <Stage>
      <FactGrid
        facts={[
          { value: 99.95, decimals: 2, unit: "%", label: "Disponibilité", detail: "Sur les douze derniers mois, maintenances annoncées comprises.", source: "Relevé de la sonde externe, déc. 2026", live: true },
          { value: 4, unit: "min", label: "Temps de réponse médian", detail: "Entre le message reçu et la première réponse humaine.", source: "Support, 3 214 conversations" },
          { value: 3, label: "Copies de chaque donnée", detail: "Dans deux centres de l'Union européenne, chiffrées au repos.", source: "Politique de sauvegarde v4", live: true },
          { value: "24 h / 24", label: "Surveillance des accès", detail: "Une connexion inhabituelle bloque la session et prévient l'administrateur.", live: true },
          { value: 12, label: "Langues de l'interface", detail: "Dont le fon et le yoruba pour les espaces apprenants.", source: "Version 5.2" },
          { value: 0, prefix: "", unit: "€", label: "Frais d'export", detail: "Tes données sortent quand tu veux, dans des formats ouverts.", source: "Conditions générales, art. 9" },
        ]}
      />
    </Stage>
  );
}

/* --------------------------------------------------------------- effects */

const AWA = { name: "Awa Mensah", role: "Responsable pédagogique", org: "Atelier Nima", id: "AN-0427", validUntil: "12/2027", photo: "/demo-media/avatars/bot-orb.webp", facts: [{ label: "Depuis", value: "2021" }, { label: "Sessions", value: "148" }, { label: "Site", value: "Cotonou" }] };

function IdBadgeDemo() {
  return (
    <Stage className="grid min-h-[520px] gap-6 p-0 sm:p-0">
      <div className="flex h-12 items-center gap-3 rounded-t-xl border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-4">
        <span className="flex items-center gap-2 text-[14px] font-semibold">
          <span aria-hidden="true" className="size-2 rotate-45 bg-primary" />
          Équipe
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <IdBadgeDrop person={{ name: "Koffi Agbodjan", role: "Formateur, comptabilité", org: "Atelier Nima", id: "AN-0311", validUntil: "06/2027", facts: [{ label: "Depuis", value: "2023" }, { label: "Sessions", value: "62" }, { label: "Site", value: "Porto-Novo" }] }} align="end">
            <Initials name="Koffi Agbodjan" size={30} />
          </IdBadgeDrop>
          <IdBadgeDrop person={AWA} align="end">
            <Initials name="Awa Mensah" size={30} />
          </IdBadgeDrop>
        </div>
      </div>
      <div className="grid place-items-center px-4 pb-6">
        <IdBadge person={AWA} drop />
        <p className="mt-4 max-w-[34ch] text-center text-[12.5px] text-muted-foreground">Prends le badge et lance-le ; survole les initiales en haut à droite.</p>
      </div>
    </Stage>
  );
}

function TextOutlineDemo() {
  return (
    <Stage className="grid gap-3 py-10">
      <TextOutlineReveal text="Dahomey" href="#accueil" />
      <p className="text-center font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">Passe le pointeur sur le mot</p>
    </Stage>
  );
}

function Node({ id, icon, label, hub }: { id: string; icon: React.ReactNode; label: string; hub?: boolean }) {
  return (
    <div
      data-node={id}
      tabIndex={0}
      className={cn(
        "flex items-center gap-2 rounded-lg bg-[var(--surface-1)] px-3 py-2 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:text-muted-foreground",
        hub && "flex-col gap-1.5 px-5 py-4 text-[14px] font-semibold [&_svg]:size-5 [&_svg]:text-primary",
      )}
    >
      {icon}
      <span className={hub ? undefined : "sr-only sm:not-sr-only"}>{label}</span>
    </div>
  );
}

function ConnectorDemo() {
  return (
    <Stage className="py-8">
      <ConnectorBeams
        label="Les sources reliées au moteur de relance"
        links={[
          { from: "agenda", to: "hub" },
          { from: "mail", to: "hub", label: "IMAP" },
          { from: "pay", to: "hub", label: "webhook" },
          { from: "hub", to: "crm" },
          { from: "hub", to: "sign" },
          { from: "hub", to: "notif" },
        ]}
        className="mx-auto grid max-w-[640px] grid-cols-[auto_auto_auto] items-center justify-between gap-x-6 gap-y-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-x-20"
      >
        <div className="grid justify-items-start gap-5">
          <Node id="agenda" icon={<CalendarClock />} label="Agenda" />
          <Node id="mail" icon={<Mail />} label="Boîte mail" />
          <Node id="pay" icon={<CreditCard />} label="Paiements" />
        </div>
        <Node id="hub" hub icon={<BellRing />} label="Relances" />
        <div className="grid justify-items-end gap-5 sm:justify-items-stretch">
          <Node id="crm" icon={<Users />} label="Clients" />
          <Node id="sign" icon={<FileSignature />} label="Signature" />
          <Node id="notif" icon={<MessageSquareText />} label="Messages" />
        </div>
      </ConnectorBeams>
    </Stage>
  );
}

function BounceDemo() {
  return (
    <Stage className="grid gap-8 py-10 sm:grid-cols-3">
      <div className="grid place-items-center">
        <BounceLoader balls={1} height={80} size={14} showLabel label="Une balle" />
      </div>
      <div className="grid place-items-center">
        <BounceLoader showLabel label="Chargement" />
      </div>
      <div className="grid place-items-center">
        <BounceLoader balls={7} height={40} size={7} restitution={0.45} duration={1400} showLabel label="Envoi en cours" />
      </div>
    </Stage>
  );
}

/* ----------------------------------------------------------- app screens */

const at = (day: number, h: number, m: number) => new Date(2026, 11, day, h, m).toISOString();

function TimelineDemo() {
  const [events, setEvents] = React.useState<TimelineEvent[]>([
    { id: "e1", at: at(18, 9, 42), type: "paiement", title: "Virement reçu pour F-2026-104", actor: "Banque", meta: "+1 450 €" },
    { id: "e2", at: at(18, 9, 5), type: "document", title: "Convention signée par l'entreprise", actor: "Inès Dossou", detail: "Signature électronique avancée, certificat vérifié. Le document est rangé dans le dossier de la session de janvier." },
    { id: "e3", at: at(17, 17, 20), type: "message", title: "Relance envoyée à la Pharmacie du Port", actor: "Automatisation", detail: "Modèle « Relance courtoise », deuxième envoi. Prochaine relance prévue le 22 décembre." },
    { id: "e4", at: at(17, 11, 3), type: "equipe", title: "Marc Houngbo a rejoint l'espace", actor: "Awa Mensah", meta: "Formateur" },
    { id: "e5", at: at(15, 16, 48), type: "document", title: "Programme « Accueil client » mis à jour", actor: "Koffi Agbodjan", meta: "v3", detail: "Deux modules réordonnés, durée totale portée à 14 heures." },
    { id: "e6", at: at(15, 8, 30), type: "paiement", title: "Échec du prélèvement de l'offre Équipe", actor: "Banque", meta: "49 €" },
  ]);
  const added = React.useRef(0);
  const add = () => {
    added.current += 1;
    setEvents((e) => [{ id: `n${added.current}`, at: new Date(NOW.getTime() + added.current * 60_000).toISOString(), type: "message", title: `Nouveau message de l'apprenant n° ${added.current}`, actor: "Messagerie" }, ...e]);
  };
  return (
    <Stage className="grid gap-4">
      <EventTimeline
        now={NOW}
        events={events}
        types={{
          paiement: { label: "Paiements", color: "var(--primary)" },
          document: { label: "Documents", color: "var(--brand-3)" },
          message: { label: "Messages", color: "var(--brand-2)" },
          equipe: { label: "Équipe", color: "var(--foreground)" },
        }}
      />
      <button type="button" onClick={add} className="h-9 w-fit rounded-lg bg-[var(--surface-2)] px-3.5 text-[13px] hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-ring">
        Simuler un évènement
      </button>
    </Stage>
  );
}

function DirectoryDemo() {
  return (
    <Stage>
      <DirectorySearch
        groupLabel="Département"
        entries={[
          { id: "1", name: "Élodie Hounkpè", role: "Formatrice en comptabilité", org: "Cabinet Hounkpè", city: "Cotonou", group: "Littoral", tags: ["Comptabilité", "Paie"], email: "elodie@exemple.bj" },
          { id: "2", name: "Koffi Agbodjan", role: "Consultant qualité", org: "Atelier Nima", city: "Porto-Novo", group: "Ouémé", tags: ["Qualité", "Audit"], email: "koffi@exemple.bj" },
          { id: "3", name: "Awa Mensah", role: "Responsable pédagogique", org: "Atelier Nima", city: "Cotonou", group: "Littoral", tags: ["Pédagogie"], email: "awa@exemple.bj" },
          { id: "4", name: "Marc Houngbo", role: "Formateur en sécurité", org: "Prévention Plus", city: "Abomey", group: "Zou", tags: ["Sécurité", "Secourisme"], email: "marc@exemple.bj" },
          { id: "5", name: "Inès Dossou", role: "Juriste, droit du travail", org: "Dossou Conseil", city: "Ouidah", group: "Atlantique", tags: ["Droit", "Paie"], email: "ines@exemple.bj" },
          { id: "6", name: "Rachidi Bello", role: "Formateur en anglais des affaires", org: "Lingua Bénin", city: "Parakou", group: "Borgou", tags: ["Langues"], email: "rachidi@exemple.bj" },
          { id: "7", name: "Sèna Adjovi", role: "Designer pédagogique", org: "Studio Lumière", city: "Abomey-Calavi", group: "Atlantique", tags: ["Pédagogie", "Numérique"], email: "sena@exemple.bj" },
          { id: "8", name: "Yao Kpadé", role: "Auditeur certification", org: "Qualis Afrique", city: "Cotonou", group: "Littoral", tags: ["Audit", "Qualité"], email: "yao@exemple.bj" },
        ]}
        onExport={() => undefined}
      />
    </Stage>
  );
}

function EInvoiceDemo() {
  return (
    <Stage className="p-2 sm:p-4">
      <EInvoiceViewer
        invoice={{
          number: "F-2026-0142",
          issuedAt: "2026-12-02",
          dueAt: "2027-01-01",
          seller: { name: "Atelier Nima SAS", address: "12 rue des Tisserands, 69002 Lyon", siren: "732829320", vatId: "FR44732829320" },
          buyer: { name: "Pharmacie du Port", address: "3 quai de la Marine, 13002 Marseille", vatId: "FR40303265045" },
          lines: [
            { label: "Formation « Accueil client », 2 jours", quantity: 2, unit: 65000, vat: 20, code: "FORM-ACC" },
            { label: "Supports imprimés", quantity: 12, unit: 1500, vat: 5.5 },
            { label: "Frais de déplacement", quantity: 1, unit: 18000, vat: 20 },
          ],
          iban: "FR7630006000011234567890189",
          declared: { net: 166000, vat: 30590, gross: 196590 },
          note: "Pénalités de retard : trois fois le taux d'intérêt légal. Indemnité forfaitaire pour frais de recouvrement : 40 €.",
        }}
      />
    </Stage>
  );
}

function InvoiceHistoryDemo() {
  return (
    <Stage>
      <InvoiceHistory
        onDownload={() => undefined}
        invoices={[
          { id: "1", number: "F-2026-012", date: "2026-12-01", amount: 14700, status: "failed", description: "Offre Équipe, 3 places, décembre" },
          { id: "2", number: "F-2026-011", date: "2026-11-01", amount: 14700, status: "paid", description: "Offre Équipe, 3 places, novembre" },
          { id: "3", number: "F-2026-010", date: "2026-10-01", amount: 9800, status: "paid", description: "Offre Équipe, 2 places, octobre" },
          { id: "4", number: "F-2026-009", date: "2026-09-14", amount: 4900, status: "refunded", description: "Place ajoutée puis retirée" },
          { id: "5", number: "F-2026-008", date: "2026-09-01", amount: 9800, status: "paid", description: "Offre Équipe, 2 places, septembre" },
          { id: "6", number: "F-2025-014", date: "2025-12-01", amount: 4900, status: "paid", description: "Offre Solo, décembre" },
        ]}
      />
    </Stage>
  );
}

function PaymentFailureDemo() {
  return (
    <Stage className="grid place-items-center">
      <PaymentFailure
        className="w-full max-w-[640px]"
        amount={14700}
        plan="l'offre Équipe (3 places)"
        failedAt="2026-12-01"
        reason="carte expirée"
        card={{ brand: "Visa", last4: "4821", expires: "11/26" }}
        now={NOW}
        attempts={[
          { at: "2026-12-01", result: "failed" },
          { at: "2026-12-04", result: "failed" },
          { at: "2026-12-21", result: "pending" },
        ]}
        suspendAt="2026-12-28"
        onRetry={() => new Promise((resolve) => window.setTimeout(() => resolve(false), 1200))}
        onUpdateCard={() => undefined}
      />
    </Stage>
  );
}

function FilePreviewDemo() {
  return (
    <Stage>
      <FileGallery
        label="Pièces du dossier"
        files={[
          { id: "1", name: "ganvie-maison.webp", src: `${PHOTO}/ganvie-maison.webp`, type: "image/webp", size: 214_000, updatedAt: "2026-12-12", alt: "Maison sur pilotis à toit de chaume à Ganvié" },
          { id: "2", name: "accord-de-prestation.pdf", src: "/signature/accord-de-prestation.pdf", type: "application/pdf", size: 48_200, updatedAt: "2026-12-10" },
          { id: "3", name: "kente-tafi.webp", src: `${PHOTO}/kente-tafi.webp`, type: "image/webp", size: 198_000, updatedAt: "2026-12-08", alt: "Bandes de kente colorées" },
          {
            id: "4",
            name: "compte-rendu.md",
            src: "data:text/markdown;charset=utf-8,Compte%20rendu",
            type: "text/markdown",
            size: 1_240,
            updatedAt: "2026-12-15",
            text: "# Compte rendu de la visite\n\n- Toiture : chaume refait côté lac, à surveiller côté rue.\n- Pilotis : deux poteaux à remplacer avant la saison des pluies.\n- Garde-corps : bon état.\n\nProchaine visite : 15 janvier.",
          },
          { id: "5", name: "accueil.mp3", src: "/demo-media/voice/fr-femme-accueil.mp3", type: "audio/mpeg", size: 28_700, updatedAt: "2026-12-05" },
          { id: "6", name: "export-comptable.zip", src: "#", size: 3_400_000, updatedAt: "2026-12-01" },
        ]}
      />
    </Stage>
  );
}

function SupportDemo() {
  const [messages, setMessages] = React.useState<SupportMessage[]>([
    { id: "m1", from: "team", text: "Bonjour ! Je suis Awa, de l'équipe. Une question sur ta facture ou sur l'outil ?", at: at(18, 9, 12), author: "Awa Mensah" },
  ]);
  const send = async (text: string) => {
    const at = new Date().toISOString();
    setMessages((m) => [...m, { id: `me-${m.length}`, from: "me", text, at }]);
    await new Promise((r) => window.setTimeout(r, 700));
    setMessages((m) => [...m, { id: `team-${m.length}`, from: "team", text: "Bien reçu, je regarde et je reviens vers toi dans la matinée.", at: new Date().toISOString(), author: "Awa Mensah" }]);
  };
  return (
    <Stage className="relative min-h-[660px] overflow-hidden">
      <div className="grid max-w-[420px] gap-2 text-[13.5px] text-muted-foreground">
        <p className="font-mono text-[11px] tracking-[0.06em] uppercase">Ton espace</p>
        <p>Le bouton rond en bas à droite ouvre l&apos;aide sans quitter la page : la conversation avec l&apos;équipe, et les articles.</p>
      </div>
      <SupportLauncher
        position="absolute"
        defaultOpen
        messages={messages}
        onSend={send}
        unread={1}
        team={["Awa Mensah", "Koffi Agbodjan", "Inès Dossou"]}
        articles={[
          { id: "a1", title: "Changer de moyen de paiement", summary: "Carte, prélèvement ou virement : où le faire et quand il s'applique.", href: "#paiement" },
          { id: "a2", title: "Ajouter une place à l'équipe", summary: "La place est facturée au prorata jusqu'à la fin du mois.", href: "#places" },
          { id: "a3", title: "Exporter tes données", summary: "Tout l'espace en CSV et en PDF, à tout moment.", href: "#export" },
          { id: "a4", title: "Inviter un formateur extérieur", summary: "Un accès limité à ses sessions, sans voir la facturation.", href: "#inviter" },
        ]}
      />
    </Stage>
  );
}

function ReviewDemo() {
  return (
    <Stage>
      <ReviewBoard
        items={[
          { id: "r1", meta: "Mathématiques · 4e", title: "Fractions : partager une pizza entre 6", body: "Trois questions guidées, de la représentation à la simplification, avec une correction pas à pas.", tags: ["15 min", "Facile"] },
          { id: "r2", meta: "Français · 3e", title: "Réécrire un dialogue au discours indirect", body: "Un extrait de huit répliques à transformer ; les verbes introducteurs sont donnés.", tags: ["20 min", "Moyen"] },
          { id: "r3", meta: "Physique · 2de", title: "Mesurer la vitesse d'une pirogue", body: "À partir d'une vidéo du lac, relever distance et durée, puis calculer la vitesse moyenne.", tags: ["25 min", "Moyen"] },
          { id: "r4", meta: "Anglais · 5e", title: "Décrire son quartier en cinq phrases", body: "Vocabulaire des lieux et prépositions ; un modèle audio à écouter avant.", tags: ["10 min", "Facile"] },
          { id: "r5", meta: "Histoire · 1re", title: "Lire une carte du royaume au XIXe siècle", body: "Repérer les villes, les routes de commerce et les frontières sur un document d'époque.", tags: ["30 min", "Difficile"] },
        ]}
      />
    </Stage>
  );
}

function VoiceDemo() {
  return (
    <Stage>
      <VoicePicker
        defaultValue="v1"
        voices={[
          { id: "v1", name: "Claire", language: "Français · France", traits: ["posée", "chaleureuse"], sample: "/demo-media/voice/fr-femme-accueil.mp3" },
          { id: "v2", name: "Hugo", language: "Français · France", traits: ["claire", "directe"], sample: "/demo-media/voice/fr-homme-accueil.mp3" },
          { id: "v3", name: "Grace", language: "Anglais · Royaume-Uni", traits: ["souriante"], sample: "/demo-media/voice/en-female-greeting.mp3" },
          { id: "v4", name: "Daniel", language: "Anglais · États-Unis", traits: ["grave", "calme"], sample: "/demo-media/voice/en-male-greeting.mp3" },
        ]}
      />
    </Stage>
  );
}

function AnnotationsDemo() {
  return (
    <Stage>
      <ImageAnnotations
        src={`${PHOTO}/ganvie-maison.webp`}
        alt="Maison sur pilotis à toit de chaume, au-dessus de la végétation du lac, à Ganvié"
        categories={{
          structure: { label: "Structure", color: "var(--primary)" },
          toiture: { label: "Toiture", color: "var(--brand-2)" },
          abords: { label: "Abords", color: "var(--brand-3)" },
        }}
        annotations={[
          { id: "a1", label: "Toit de chaume", category: "toiture", box: { x: 1, y: 1, w: 76, h: 16 }, confidence: 0.97, note: "Chaume refait récemment côté lac ; bords réguliers." },
          { id: "a2", label: "Toit de l'annexe", category: "toiture", box: { x: 78, y: 11, w: 21, h: 19 }, confidence: 0.91 },
          { id: "a3", label: "Pilotis porteurs", category: "structure", box: { x: 53, y: 43, w: 12, h: 29 }, confidence: 0.94, note: "Poteaux doublés sous l'angle ; pied à surveiller au niveau de l'eau." },
          { id: "a4", label: "Pilotis d'angle", category: "structure", box: { x: 12.5, y: 47, w: 5.5, h: 19 }, confidence: 0.88 },
          { id: "a5", label: "Garde-corps", category: "structure", box: { x: 1, y: 24, w: 68, h: 17 }, confidence: 0.82, note: "Lisses continues, aucune rupture visible." },
          { id: "a6", label: "Jacinthes d'eau", category: "abords", box: { x: 0, y: 77, w: 100, h: 23 }, confidence: 0.86, note: "Couvrent la surface au pied de la maison." },
          { id: "a7", label: "Pieu incliné", category: "abords", box: { x: 81.5, y: 63, w: 8.5, h: 28 }, confidence: 0.73, note: "Ancien poteau penché, sans rôle porteur apparent." },
        ]}
      />
    </Stage>
  );
}

function RegistryDemo() {
  return (
    <Stage>
      <DocumentRegistry
        now={NOW}
        onUpload={() => undefined}
        documents={[
          { id: "d1", name: "Attestation d'assurance responsabilité civile", category: "Assurance", owner: "Inès Dossou", filedAt: "2025-12-10", expiresAt: "2026-12-31", version: "4", history: [{ version: "3", filedAt: "2024-12-12", by: "Inès Dossou" }, { version: "2", filedAt: "2023-12-08", by: "Inès Dossou" }] },
          { id: "d2", name: "Certificat qualité des actions de formation", category: "Certification", owner: "Koffi Agbodjan", filedAt: "2024-03-02", expiresAt: "2027-03-01", version: "2", history: [{ version: "1", filedAt: "2021-03-04", by: "Koffi Agbodjan" }] },
          { id: "d3", name: "Extrait Kbis", category: "Juridique", owner: "Awa Mensah", filedAt: "2026-06-15", expiresAt: "2026-12-15", version: "7" },
          { id: "d4", name: "Règlement intérieur des stagiaires", category: "Pédagogie", owner: "Awa Mensah", filedAt: "2025-09-01", expiresAt: null, version: "3", history: [{ version: "2", filedAt: "2023-09-01" }] },
          { id: "d5", name: "Attestation de vigilance URSSAF", category: "Social", owner: "Inès Dossou", filedAt: null },
          { id: "d6", name: "Bilan pédagogique et financier", category: "Déclaration", owner: "Koffi Agbodjan", filedAt: "2026-05-20", expiresAt: "2027-05-31", version: "1" },
          { id: "d7", name: "Habilitation sécurité incendie", category: "Sécurité", owner: "Marc Houngbo", filedAt: "2025-01-10", expiresAt: "2027-01-10", version: "1" },
        ]}
      />
    </Stage>
  );
}
