"use client";

import { useState, type ComponentType } from "react";
import { FloatingHeader } from "@/registry/dahomey/ui/blocks/floating-header";
import { MobileMenu } from "@/registry/dahomey/ui/blocks/mobile-menu";
import { NavDropdown } from "@/registry/dahomey/ui/blocks/nav-dropdown";
import { TicketFooter } from "@/registry/dahomey/ui/blocks/ticket-footer";
import { ChamferCta, ChamferLink } from "@/registry/dahomey/ui/ui/chamfer-cta";
import { ChamferFrame } from "@/registry/dahomey/ui/ui/chamfer-frame";
import { Diamond } from "@/registry/dahomey/ui/ui/diamond";
import { FocusFrameButton } from "@/registry/dahomey/ui/ui/focus-frame-button";
import { IconTrailButton } from "@/registry/dahomey/ui/ui/icon-trail-button";
import { LoaderLineFold } from "@/registry/dahomey/ui/ui/loader-line-fold";
import { PageRails } from "@/registry/dahomey/ui/ui/page-rails";
import { SlantMorphButton } from "@/registry/dahomey/ui/ui/slant-morph-button";
import { TypedEyebrow } from "@/registry/dahomey/ui/motion/typed-eyebrow";

const SERVICES = [
  {
    label: "Stratégie",
    description: "Positionnement, offre et feuille de route.",
    href: "#strategie",
  },
  {
    label: "Design produit",
    description: "Parcours, maquettes et système de design.",
    href: "#design",
    current: true,
  },
  {
    label: "Développement",
    description: "Sites et applications, livrés en continu.",
    href: "#developpement",
  },
  {
    label: "Accompagnement",
    description: "Suivi, mesures et améliorations chaque mois.",
    href: "#accompagnement",
  },
];
const LINKS = [
  { label: "Méthode", href: "#methode" },
  { label: "Réalisations", href: "#realisations" },
  { label: "Tarifs", href: "#tarifs" },
  { label: "Journal", href: "#journal" },
];

function Wordmark() {
  return (
    <span className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em]">
      <Diamond size={8} />
      Atelier Nima
    </span>
  );
}

/** A quiet page body under the header demos: a real-looking hero, no placeholder art. */
function PageBody() {
  return (
    <div className="mx-auto max-w-[980px] px-6 pt-16 pb-24">
      <TypedEyebrow phrases={["Studio de produits numériques"]} />
      <h2 className="mt-8 max-w-[16ch] text-[clamp(32px,5cqw,56px)] leading-[1.05] font-normal tracking-[-0.04em] text-foreground">
        Des produits clairs, livrés sans détour.
      </h2>
      <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground">
        Une équipe resserrée pour concevoir, construire et faire grandir votre
        produit, avec un point d&apos;étape chaque semaine.
      </p>
    </div>
  );
}

function Center({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid min-h-full place-items-center p-8 ${className}`}>
      {children}
    </div>
  );
}

function FloatingHeaderDemo() {
  return (
    <div className="@container min-h-full">
      <FloatingHeader
        brand={<Wordmark />}
        menu={{ label: "Expertises", links: SERVICES }}
        links={LINKS}
        cta={{ label: "Prendre rendez-vous", href: "#contact" }}
        sticky={false}
      />
      <PageBody />
    </div>
  );
}

function NavDropdownDemo() {
  return (
    <div className="flex justify-center p-8">
      <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-1)] p-1.5">
        <NavDropdown
          label="Expertises"
          links={SERVICES}
          active
          defaultOpen
          align="start"
          footer={<ChamferLink href="#tout">Toutes les expertises</ChamferLink>}
        />
        <NavDropdown
          label="Ressources"
          align="end"
          links={[
            {
              label: "Guides",
              description: "Pas à pas pour lancer votre projet.",
              href: "#guides",
            },
            {
              label: "Études de cas",
              description: "Ce que nous avons livré, en chiffres.",
              href: "#cas",
            },
          ]}
        />
      </div>
    </div>
  );
}

function MobileMenuDemo() {
  return (
    <div className="flex items-start justify-between p-4">
      <Wordmark />
      <MobileMenu
        defaultOpen
        groups={[{ title: "Expertises", links: SERVICES }, { links: LINKS }]}
        cta={{ label: "Prendre rendez-vous", href: "#contact" }}
      />
    </div>
  );
}

function PageRailsDemo() {
  return (
    <div className="@container relative min-h-[420px] overflow-hidden">
      <PageRails
        position="absolute"
        half={300}
        gutter={24}
        hideWhen={null}
        className="block"
      />
      <div className="relative mx-auto max-w-[600px] px-6 py-16">
        <TypedEyebrow phrases={["Chapitre 02 · Méthode"]} />
        <h2 className="mt-8 text-[clamp(28px,4cqw,44px)] leading-[1.08] font-normal tracking-[-0.035em]">
          Une colonne tenue par ses rails.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          Les filets cadrent la lecture sans rien ajouter au contenu. Ils se
          retirent quand le pied de page entre à l&apos;écran.
        </p>
      </div>
    </div>
  );
}

function TicketFooterDemo() {
  return <TicketFooter />;
}

function ChamferFrameDemo() {
  return (
    <div className="@container">
      <div className="grid gap-6 p-6 @3xl:grid-cols-2 @3xl:p-10">
        <ChamferFrame>
          <div className="grid gap-6 p-7">
            <TypedEyebrow phrases={["Offre de lancement"]} />
            <p className="text-[26px] leading-tight font-normal tracking-[-0.03em]">
              Un site prêt en six semaines.
            </p>
            <p className="text-[14px] leading-relaxed text-muted-foreground">
              Cadrage, design, développement et mise en ligne, avec un seul
              interlocuteur.
            </p>
            <ChamferCta href="#offre" size="sm" className="justify-self-start">
              Voir l&apos;offre
            </ChamferCta>
          </div>
        </ChamferFrame>
        <ChamferFrame tone="graphite">
          <div className="grid gap-6 p-7">
            <p className="font-mono text-[12px] tracking-[0.08em] text-[#9da095] uppercase">
              Graphite
            </p>
            <p className="text-[26px] leading-tight font-normal tracking-[-0.03em]">
              Le panneau sombre, dans les deux modes.
            </p>
            <p className="text-[14px] leading-relaxed text-[#9da095]">
              Pour un encart qui doit trancher sur la page, en clair comme en
              sombre.
            </p>
          </div>
        </ChamferFrame>
      </div>
    </div>
  );
}

function ChamferCtaDemo() {
  return (
    <Center>
      <div className="grid justify-items-center gap-8">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ChamferCta href="#contact">Demander un devis</ChamferCta>
          <ChamferCta href="#contact" tone="accent">
            Démarrer
          </ChamferCta>
          <ChamferCta size="sm">Petit format</ChamferCta>
        </div>
        <div className="flex gap-10 pl-3 text-[15px]">
          <ChamferLink href="#a">Méthode</ChamferLink>
          <ChamferLink href="#b">Réalisations</ChamferLink>
          <ChamferLink href="#c">Contact</ChamferLink>
        </div>
      </div>
    </Center>
  );
}

function FocusFrameDemo() {
  return (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <FocusFrameButton>Demander une démo</FocusFrameButton>
        <FocusFrameButton href="#rejoindre">Nous rejoindre</FocusFrameButton>
      </div>
    </Center>
  );
}

function SlantMorphDemo() {
  return (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <SlantMorphButton>Voir le projet</SlantMorphButton>
        <SlantMorphButton href="#contact">Écrire</SlantMorphButton>
      </div>
    </Center>
  );
}

function IconTrailDemo() {
  return (
    <Center>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <IconTrailButton>Commencer maintenant</IconTrailButton>
        <IconTrailButton href="#tarifs">Voir les tarifs</IconTrailButton>
      </div>
    </Center>
  );
}

function LoaderDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="relative h-[560px]">
      <LoaderLineFold
        key={run}
        wordmark="Nima"
        location="Cotonou"
        timeZone="Africa/Porto-Novo"
        credit="Atelier Nima"
        className="h-full min-h-0 sm:min-h-0"
      >
        <div className="grid h-full place-items-center bg-background px-6 text-center">
          <div className="grid justify-items-center gap-5">
            <TypedEyebrow phrases={["La page s'ouvre"]} className="w-[260px]" />
            <p className="max-w-[16ch] text-[clamp(30px,5cqw,52px)] leading-[1.05] tracking-[-0.04em]">
              Bienvenue chez Atelier Nima.
            </p>
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              className="h-9 rounded-md bg-[var(--surface-2)] px-4 text-[13px] text-foreground outline-none hover:bg-[var(--surface-3)] focus-visible:ring-2 focus-visible:ring-ring"
            >
              Rejouer l&apos;ouverture
            </button>
          </div>
        </div>
      </LoaderLineFold>
    </div>
  );
}

function DiamondDemo() {
  return (
    <Center>
      <div className="flex items-center gap-8">
        <Diamond />
        <Diamond outline />
        <Diamond size={12} />
        <Diamond size={12} outline />
        <span className="flex w-48 items-center">
          <Diamond />
          <span className="h-px flex-1 bg-[color-mix(in_srgb,var(--foreground)_20%,transparent)]" />
          <Diamond outline />
        </span>
      </div>
    </Center>
  );
}

export const BLOCK_DEMOS: Record<string, ComponentType> = {
  "floating-header": FloatingHeaderDemo,
  "nav-dropdown": NavDropdownDemo,
  "mobile-menu": MobileMenuDemo,
  "page-rails": PageRailsDemo,
  "ticket-footer": TicketFooterDemo,
  "chamfer-frame": ChamferFrameDemo,
  "chamfer-cta": ChamferCtaDemo,
  "focus-frame-button": FocusFrameDemo,
  "slant-morph-button": SlantMorphDemo,
  "icon-trail-button": IconTrailDemo,
  "loader-line-fold": LoaderDemo,
  diamond: DiamondDemo,
};
