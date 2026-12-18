"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LightRails, type LightRailsProps } from "./light-rails";

export type LightRailsBandProps = {
  title?: React.ReactNode;
  text?: React.ReactNode;
  action?: { label: string; href: string } | null;
  light?: Omit<LightRailsProps, "children" | "className">;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: { title: "Prêt pour la saison des pluies ?", text: "Les nouvelles cartes d'alerte de crue arrivent le 1er avril, quartier par quartier.", action: { label: "Recevoir les alertes", href: "#" } },
  en: { title: "Ready for the rainy season?", text: "The new flood alert maps arrive on 1 April, district by district.", action: { label: "Get the alerts", href: "#" } },
};

/** A low, wide band between two sections: a swell of light behind a title, a sentence and an action. */
export function LightRailsBand({ title, text, action, light, locale = "fr", className }: LightRailsBandProps) {
  const copy = COPY[locale];
  const id = React.useId();
  const act = action === undefined ? copy.action : action;
  return (
    <section aria-labelledby={id} className={cn("relative isolate overflow-hidden bg-[#060a0e] text-[#f2f6f9]", className)}>
      <LightRails {...(light?.preset ? light : { preset: "saison-des-pluies", x: 0.35, spread: 0.6, ...light })} className="absolute inset-0" />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgb(6 10 14 / 0.94) 0%, rgb(6 10 14 / 0.8) 45%, rgb(6 10 14 / 0.25) 80%, rgb(6 10 14 / 0.1))" }} />
      {/* Below md the copy spans the width: the veil covers it all. */}
      <div aria-hidden="true" className="absolute inset-0 md:hidden" style={{ background: "rgb(6 10 14 / 0.62)" }} />
      <div className="relative flex min-h-[220px] flex-col items-start justify-center gap-5 px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between">
        <div className="grid max-w-[52ch] gap-2">
          <h2 id={id} className="text-[26px] leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-[30px]">
            {title ?? copy.title}
          </h2>
          <p className="text-[15px] leading-relaxed text-[#cfdbe4]">{text ?? copy.text}</p>
        </div>
        {act && (
          <a
            href={act.href}
            className="inline-flex h-11 shrink-0 items-center rounded-full bg-[#f2f6f9] px-6 text-[15px] font-medium text-[#060a0e] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2f6f9]"
          >
            {act.label}
          </a>
        )}
      </div>
    </section>
  );
}
