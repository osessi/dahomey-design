"use client";

import * as React from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { DEGRADE_SLUGS, DegradeDemo } from "@/components/lumieres/degrade-demos";
import { LIGHT_RAILS_PRESETS, LightRails, type LightRailsPresetId } from "@/registry/dahomey/ui/lumieres/light-rails";
import { LightRailsBand } from "@/registry/dahomey/ui/lumieres/light-rails-band";
import { LightRailsHero } from "@/registry/dahomey/ui/lumieres/light-rails-hero";
import { LightRailsPoster } from "@/registry/dahomey/ui/lumieres/light-rails-poster";
import { LightRailsPromo } from "@/registry/dahomey/ui/lumieres/light-rails-promo";
import { LightRailsReportCover } from "@/registry/dahomey/ui/lumieres/light-rails-report-cover";

type Locale = "fr" | "en";

/** The live rails with the presets to switch between, and the way to the studio. */
function RailsDemo({ locale }: { locale: Locale }) {
  const [preset, setPreset] = React.useState<LightRailsPresetId>("lagune");
  const current = LIGHT_RAILS_PRESETS.find((p) => p.id === preset)!;
  return (
    <div className="grid gap-3">
      <div className="relative overflow-hidden rounded-xl">
        <LightRails preset={preset} className="aspect-[16/9] w-full sm:aspect-[21/9]" />
        <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[12px] text-white" aria-live="polite">
          {current.name[locale]} · {current.mood[locale]}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={locale === "fr" ? "Préréglages" : "Presets"}>
        {LIGHT_RAILS_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === preset}
            onClick={() => setPreset(p.id)}
            className="flex h-8 items-center gap-2 rounded-full bg-surface-1 pr-3 pl-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground"
          >
            <span aria-hidden="true" className="size-5 rounded-full" style={{ background: `linear-gradient(135deg, ${p.settings.colors.join(", ")})` }} />
            {p.name[locale]}
          </button>
        ))}
        <Link href="/outils/lumiere" className="ml-auto text-[13px] font-medium underline underline-offset-4 hover:text-foreground">
          {locale === "fr" ? "Tout régler dans le studio →" : "Tune everything in the studio →"}
        </Link>
      </div>
    </div>
  );
}

export function LumiereDemo({ slug, locale = "fr" }: { slug: string; locale?: string }) {
  const lang: Locale = locale === "fr" ? "fr" : "en";
  if (DEGRADE_SLUGS.has(slug)) return <DegradeDemo slug={slug} />;
  switch (slug) {
    case "light-rails":
      return <RailsDemo locale={lang} />;
    case "light-rails-hero":
      return <LightRailsHero locale={lang} as="h2" className="rounded-xl" primary={{ label: lang === "fr" ? "Ouvrir le studio" : "Open the studio", href: lang === "fr" ? "/outils/lumiere" : "/en/outils/lumiere" }} />;
    case "light-rails-poster":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <LightRailsPoster locale={lang} className="rounded-xl" />
          <LightRailsPoster
            locale={lang}
            className="rounded-xl"
            kicker={lang === "fr" ? "Concert" : "Concert"}
            title={lang === "fr" ? "Indigo, nuit longue" : "Indigo, long night"}
            date={lang === "fr" ? "Samedi 6 février 2027, 21 h" : "Saturday 6 February 2027, 9 pm"}
            dateTime="2027-02-06T21:00"
            place={lang === "fr" ? "Jardin des Plantes, Porto-Novo" : "Botanical garden, Porto-Novo"}
            lines={lang === "fr" ? ["Jazz", "Voix", "Percussions"] : ["Jazz", "Voices", "Drums"]}
            light={{ preset: "indigo", y: 0.45 }}
          />
        </div>
      );
    case "light-rails-report-cover":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <LightRailsReportCover locale={lang} as="h2" className="rounded-xl" />
          <LightRailsReportCover
            locale={lang}
            as="h2"
            className="rounded-xl"
            label={lang === "fr" ? "Étude" : "Study"}
            title={lang === "fr" ? "Marchés de Dantokpa" : "Dantokpa markets"}
            subtitle={lang === "fr" ? "Flux, prix et saisons d'un grand marché ouest-africain" : "Flows, prices and seasons of a great West African market"}
            reference="OUL-ET-2026-03"
            light={{ preset: "papier", shape: "waves", y: 0.25, colors: ["#1f2a6b", "#c2573a", "#2f7a55"] }}
          />
        </div>
      );
    case "light-rails-band":
      return <LightRailsBand locale={lang} className="rounded-xl" />;
    case "light-rails-promo":
      return (
        <div className="flex flex-wrap justify-center gap-4 py-2">
          <LightRailsPromo locale={lang} />
          <LightRailsPromo
            badge={lang === "fr" ? "Événement" : "Event"}
            title={lang === "fr" ? "Atelier lumière" : "Light workshop"}
            text={lang === "fr" ? "Trois heures pour composer ses fonds animés, ordinateur fourni." : "Three hours to compose your animated backgrounds, computer provided."}
            price={lang === "fr" ? "Gratuit · 20 places" : "Free · 20 seats"}
            action={{ label: lang === "fr" ? "Réserver" : "Book", href: "#" }}
            light={{ preset: "ganvie" }}
          />
        </div>
      );
    default:
      return <div className={cn("grid h-40 place-items-center rounded-xl bg-surface-1 text-sm text-muted-foreground")}>{slug}</div>;
  }
}
