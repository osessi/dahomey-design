"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LightRails, type LightRailsProps } from "./light-rails";

type Action = { label: string; href: string };

export type LightRailsHeroProps = {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  lead?: React.ReactNode;
  primary?: Action | null;
  secondary?: Action | null;
  as?: "h1" | "h2";
  /** Copy on the left with the light on the right, or centred over the light. */
  align?: "start" | "center";
  /** The light: a preset and any LightRails prop. */
  light?: Omit<LightRailsProps, "children" | "className">;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: {
    eyebrow: "Nouveau · Studio de lumière",
    title: "Des fonds qui respirent, réglés en une minute.",
    lead: "Choisis une figure et trois couleurs, règle la lueur, exporte l'image ou le code. Net sur tous les écrans, sobre quand le mouvement est réduit.",
    primary: { label: "Ouvrir le studio", href: "#" },
    secondary: { label: "Voir les préréglages", href: "#" },
  },
  en: {
    eyebrow: "New · Light studio",
    title: "Backgrounds that breathe, set in a minute.",
    lead: "Pick a figure and three colours, tune the glow, export the image or the code. Sharp on every screen, calm when motion is reduced.",
    primary: { label: "Open the studio", href: "#" },
    secondary: { label: "See the presets", href: "#" },
  },
};

/** A full-width landing hero over light rails; the copy sits on a measured dark veil. */
export function LightRailsHero({ eyebrow, title, lead, primary, secondary, as: Heading = "h1", align = "start", light, locale = "fr", className }: LightRailsHeroProps) {
  const copy = COPY[locale];
  const first = primary === undefined ? copy.primary : primary;
  const second = secondary === undefined ? copy.secondary : secondary;
  const centered = align === "center";
  return (
    <section className={cn("relative isolate overflow-hidden rounded-[inherit] bg-[#05061a] text-[#f4f3ee]", className)}>
      <LightRails {...(light?.preset ? light : { preset: "lagune", x: centered ? 0 : 0.45, angle: centered ? 0 : -14, spread: centered ? 0.62 : 0.55, ...light })} className="absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: centered
            ? "radial-gradient(70% 60% at 50% 62%, rgb(3 4 16 / 0.82), rgb(3 4 16 / 0.35) 70%, transparent)"
            : "linear-gradient(90deg, rgb(3 4 16 / 0.92) 0%, rgb(3 4 16 / 0.78) 38%, rgb(3 4 16 / 0.15) 72%, transparent 100%)",
        }}
      />
      {/* Below md the copy spans the width: the veil covers it all. */}
      <div aria-hidden="true" className="absolute inset-0 md:hidden" style={{ background: "rgb(3 4 16 / 0.62)" }} />
      <div className={cn("relative mx-auto flex min-h-[560px] w-full max-w-6xl flex-col justify-center gap-6 px-6 py-20 sm:px-10 md:min-h-[640px]", centered && "items-center text-center")}>
        <p className="font-mono text-[12px] tracking-[0.12em] text-[#c9cbe6] uppercase">{eyebrow ?? copy.eyebrow}</p>
        <Heading className={cn("max-w-[15ch] text-[40px] leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-[56px] md:text-[68px]", centered && "max-w-[18ch]")}>{title ?? copy.title}</Heading>
        <p className="max-w-[46ch] text-[17px] leading-relaxed text-[#d6d7e6] text-pretty">{lead ?? copy.lead}</p>
        {(first || second) && (
          <div className={cn("mt-2 flex flex-wrap gap-3", centered && "justify-center")}>
            {first && (
              <a
                href={first.href}
                className="inline-flex h-11 items-center rounded-full bg-[#f4f3ee] px-6 text-[15px] font-medium text-[#05061a] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f3ee]"
              >
                {first.label}
              </a>
            )}
            {second && (
              <a
                href={second.href}
                className="inline-flex h-11 items-center rounded-full px-5 text-[15px] font-medium text-[#f4f3ee] ring-1 ring-[#f4f3ee]/35 transition-colors ring-inset hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f3ee]"
              >
                {second.label}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
