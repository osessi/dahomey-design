"use client";

/*
 * Demos of the gradient items (« Lumière et dégradés »). DegradeDemo renders one by slug; the
 * family page and /outils/degrades use it.
 */
import * as React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import { gradientColors } from "@/registry/dahomey/ui/lumieres/gradient-core";
import { GRADIENT_PRESETS, getPreset, presetCss } from "@/registry/dahomey/ui/lumieres/gradient-presets";
import { BACKDROPS, BACKDROP_VARIANTS, GradientSection } from "@/registry/dahomey/ui/lumieres/gradient-backdrop";
import { GradientBadge } from "@/registry/dahomey/ui/lumieres/gradient-badge";
import { GradientBorder } from "@/registry/dahomey/ui/lumieres/gradient-border";
import { GradientButton } from "@/registry/dahomey/ui/lumieres/gradient-button";
import { GradientGallery } from "@/registry/dahomey/ui/lumieres/gradient-gallery";
import { GradientHero } from "@/registry/dahomey/ui/lumieres/gradient-hero";
import { GradientText } from "@/registry/dahomey/ui/lumieres/gradient-text";
import { GrainOverlay } from "@/registry/dahomey/ui/lumieres/grain-overlay";
import { MeshGradient } from "@/registry/dahomey/ui/lumieres/mesh-gradient";
import { MeshGradientCss } from "@/registry/dahomey/ui/lumieres/mesh-gradient-css";

type Locale = "fr" | "en";

const Stage = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-xl bg-background p-4 sm:p-6", className)}>{children}</div>;

const Caption = ({ children }: { children: React.ReactNode }) => <p className="font-mono text-[11px] text-muted-foreground">{children}</p>;

const colorsOf = (slug: string) => {
  const p = getPreset(slug);
  return p ? gradientColors(p.gradient) : [];
};

function MeshDemo({ locale }: { locale: Locale }) {
  return (
    <div className="grid gap-3">
      <div className="relative h-[340px] overflow-hidden rounded-xl sm:h-[420px]">
        <MeshGradient className="absolute inset-0" seed={3} />
        <div className="absolute bottom-4 left-4 rounded-md bg-background/70 px-2 py-1 font-mono text-[11px] text-foreground">
          {locale === "fr" ? "couleurs du thème · WebGL" : "theme colours · WebGL"}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {["lagune-matin", "indigo-encre", "laterite-nuit"].map((slug) => (
          <div key={slug} className="grid gap-1.5">
            <MeshGradientCss colors={colorsOf(slug)} points={getPreset(slug)!.gradient.points} className="aspect-[4/3] rounded-lg" />
            <Caption>{getPreset(slug)!.name[locale]}</Caption>
          </div>
        ))}
      </div>
    </div>
  );
}

function MeshCssDemo({ locale }: { locale: Locale }) {
  const slugs = ["aube-ivoire", "terre-cuite-claire", "brume-indigo", "lagune-nuit", "fumee-sombre", "theme-kente"];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {slugs.map((slug) => {
        const p = getPreset(slug)!;
        return (
          <MeshGradientCss key={slug} colors={gradientColors(p.gradient)} points={p.gradient.points} className="aspect-[5/4] rounded-xl">
            <p className={cn("p-3 text-sm font-medium", p.ink === "dark" ? "text-black/80" : "text-white/90")}>{p.name[locale]}</p>
          </MeshGradientCss>
        );
      })}
    </div>
  );
}

function PresetsDemo({ locale }: { locale: Locale }) {
  const themes = GRADIENT_PRESETS.filter((p) => p.mood === "dahomey" && p.tone === "dark");
  const free = ["aube-rosee", "sable-chaud", "four-a-pain", "halo-nocturne", "eau-calme", "coton"];
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-5 gap-2">
        {themes.map((p) => (
          <div key={p.slug} className="grid gap-1">
            <div className="aspect-square rounded-lg" style={{ background: presetCss(p.slug) }} />
            <Caption>{p.name[locale].replace(/^Thème |, sombre$| theme, dark$/g, "")}</Caption>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {free.map((slug) => (
          <div key={slug} className="aspect-[3/4] rounded-lg" style={{ background: presetCss(slug) }} title={getPreset(slug)!.name[locale]} />
        ))}
      </div>
      <pre className="overflow-x-auto rounded-lg bg-surface-2 p-3 font-mono text-[11.5px] leading-relaxed text-muted-foreground">
        {`<div style={presetStyle("laterite-nuit")} />\n<div className={presetTailwind("aube-rosee")} />\n<div style={{ background: themeGradientCss("mesh") }} />`}
      </pre>
    </div>
  );
}

function TextDemo({ locale }: { locale: Locale }) {
  return (
    <Stage className="grid gap-6 py-10 text-center">
      <h3 className="text-[clamp(2rem,6vw,3.6rem)] leading-[1.05] font-semibold tracking-[-0.035em]">
        {locale === "fr" ? "Des pages qui " : "Pages that "}
        <GradientText animate>{locale === "fr" ? "respirent" : "breathe"}</GradientText>
      </h3>
      <p className="text-2xl font-semibold tracking-tight">
        <GradientText colors={["oklch(0.52 0.14 280)", "oklch(0.62 0.09 235)"]}>{locale === "fr" ? "Indigo, immobile" : "Indigo, still"}</GradientText>
        <span className="mx-3 text-muted-foreground">·</span>
        <GradientText colors={["oklch(0.5 0.13 38)", "oklch(0.68 0.12 62)"]} angle={0}>
          {locale === "fr" ? "Latérite, vertical" : "Laterite, vertical"}
        </GradientText>
      </p>
    </Stage>
  );
}

function BorderDemo({ locale }: { locale: Locale }) {
  const card = (title: string, line: string) => (
    <div className="grid gap-1 p-5">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-sm text-muted-foreground">{line}</p>
    </div>
  );
  return (
    <Stage className="grid gap-4 sm:grid-cols-3">
      <GradientBorder>{card(locale === "fr" ? "Immobile" : "Still", locale === "fr" ? "Un filet en dégradé." : "A gradient hairline.")}</GradientBorder>
      <GradientBorder animate width={1.5} radius={20}>
        {card(locale === "fr" ? "Qui tourne" : "Turning", locale === "fr" ? "Huit secondes par tour." : "Eight seconds a turn.")}
      </GradientBorder>
      <GradientBorder animate arc width={1.5} radius={20} duration={5}>
        {card(locale === "fr" ? "Un arc" : "An arc", locale === "fr" ? "Seule une partie s'allume." : "Only part of it lights up.")}
      </GradientBorder>
    </Stage>
  );
}

function ButtonDemo({ locale }: { locale: Locale }) {
  return (
    <Stage className="grid gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <GradientButton size="lg">
          {locale === "fr" ? "Commencer" : "Get started"} <ArrowRight aria-hidden />
        </GradientButton>
        <GradientButton variant="outline" size="lg">
          {locale === "fr" ? "Voir les tarifs" : "See pricing"}
        </GradientButton>
        <GradientButton variant="soft" size="lg">
          <Sparkles aria-hidden /> {locale === "fr" ? "Essayer" : "Try it"}
        </GradientButton>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <GradientButton size="sm">{locale === "fr" ? "Petit" : "Small"}</GradientButton>
        <GradientButton>{locale === "fr" ? "Moyen" : "Medium"}</GradientButton>
        <GradientButton disabled>{locale === "fr" ? "Désactivé" : "Disabled"}</GradientButton>
      </div>
    </Stage>
  );
}

function BadgeDemo({ locale }: { locale: Locale }) {
  return (
    <Stage className="flex flex-wrap items-center gap-3">
      <GradientBadge dot>{locale === "fr" ? "Nouveau" : "New"}</GradientBadge>
      <GradientBadge variant="fill">Studio</GradientBadge>
      <GradientBadge variant="outline" dot>
        {locale === "fr" ? "Bêta" : "Beta"}
      </GradientBadge>
      <GradientBadge variant="outline">{locale === "fr" ? "Offre annuelle" : "Annual plan"}</GradientBadge>
    </Stage>
  );
}

function BackdropDemo({ locale }: { locale: Locale }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {BACKDROP_VARIANTS.map((v) => (
        <GradientSection key={v} as="div" variant={v} className="rounded-xl bg-background" innerClassName="px-4 py-10 sm:px-5 sm:py-12">
          <p className="text-[15px] font-semibold tracking-tight">{BACKDROPS[v].label[locale]}</p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground">variant=&quot;{v}&quot;</p>
        </GradientSection>
      ))}
    </div>
  );
}

function HeroDemo({ locale }: { locale: Locale }) {
  return (
    <div className="overflow-hidden rounded-xl bg-background">
      <GradientHero
        level={2}
        eyebrow={<GradientBadge dot>{locale === "fr" ? "Nouveau · Studio" : "New · Studio"}</GradientBadge>}
        title={locale === "fr" ? "Des pages qui ont de la lumière" : "Pages with light in them"}
        highlight={locale === "fr" ? "de la lumière" : "light"}
        lead={locale === "fr" ? "Des fonds vivants et sobres, aux couleurs de votre thème, qui s'arrêtent quand on ne les regarde pas." : "Living, sober backgrounds in your theme's colours, that stop when nobody is looking."}
        actions={
          <>
            <GradientButton size="lg">{locale === "fr" ? "Commencer" : "Get started"}</GradientButton>
            <GradientButton size="lg" variant="outline">
              {locale === "fr" ? "Voir la galerie" : "See the gallery"}
            </GradientButton>
          </>
        }
      />
    </div>
  );
}

function GrainDemo({ locale }: { locale: Locale }) {
  const bg = presetCss("four-a-pain");
  const tile = (label: string, grain?: React.ReactNode) => (
    <div className="relative isolate aspect-[4/3] overflow-hidden rounded-xl" style={{ background: bg }}>
      {grain}
      <span className="absolute bottom-2 left-2 rounded bg-black/35 px-1.5 py-0.5 font-mono text-[11px] text-white">{label}</span>
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {tile(locale === "fr" ? "sans grain" : "no grain")}
      {tile("fine · 0.2", <GrainOverlay opacity={0.2} />)}
      {tile("coarse · 0.3", <GrainOverlay opacity={0.3} size="coarse" />)}
      {tile(locale === "fr" ? "animé" : "animated", <GrainOverlay opacity={0.25} animate />)}
    </div>
  );
}

function GalleryDemo({ locale }: { locale: Locale }) {
  const presets = React.useMemo(() => GRADIENT_PRESETS.filter((_, i) => i % 6 === 0), []);
  return <GradientGallery presets={presets} locale={locale} />;
}

const DEMOS: Record<string, (props: { locale: Locale }) => React.ReactElement> = {
  "mesh-gradient": MeshDemo,
  "mesh-gradient-css": MeshCssDemo,
  "gradient-presets": PresetsDemo,
  "gradient-gallery": GalleryDemo,
  "gradient-text": TextDemo,
  "gradient-border": BorderDemo,
  "gradient-button": ButtonDemo,
  "gradient-badge": BadgeDemo,
  "gradient-backdrop": BackdropDemo,
  "gradient-hero": HeroDemo,
  "grain-overlay": GrainDemo,
};

/** The slugs this file has a demo for. */
export const DEGRADE_SLUGS = new Set(Object.keys(DEMOS));

/** The demo of one gradient item. */
export function DegradeDemo({ slug }: { slug: string }) {
  const locale = (useLocale() === "en" ? "en" : "fr") as Locale;
  const Demo = DEMOS[slug];
  return Demo ? <Demo locale={locale} /> : null;
}
