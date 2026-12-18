"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LightRails, type LightRailsProps } from "./light-rails";

export type LightRailsPromoProps = {
  badge?: string;
  title?: string;
  text?: string;
  price?: string;
  action?: { label: string; href: string } | null;
  as?: "h2" | "h3";
  light?: Omit<LightRailsProps, "children" | "className">;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: { badge: "Offre de lancement", title: "Studio Pro", text: "Exports 4K et vidéo, préréglages partagés avec ton équipe.", price: "9 000 FCFA / mois", action: { label: "Commencer", href: "#" } },
  en: { badge: "Launch offer", title: "Studio Pro", text: "4K and video exports, presets shared with your team.", price: "9,000 FCFA / month", action: { label: "Get started", href: "#" } },
};

/** An offer card: the light at the top, then a badge, the title, a line, the price and a button. */
export function LightRailsPromo({ badge, title, text, price, action, as: Heading = "h3", light, locale = "fr", className }: LightRailsPromoProps) {
  const copy = COPY[locale];
  const act = action === undefined ? copy.action : action;
  return (
    <article className={cn("relative isolate flex w-full max-w-[380px] flex-col overflow-hidden rounded-[22px] bg-[#07050b] text-[#f7f2ec] ring-1 ring-white/10", className)}>
      <div className="relative h-[200px]">
        <LightRails {...(light?.preset ? light : { preset: "nuit-d-abomey", y: -0.15, ...light })} className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: "linear-gradient(180deg, transparent, #07050b)" }} />
        <span className="absolute top-4 left-4 rounded-full bg-[#07050b]/85 px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-[#f7f2ec] uppercase">{badge ?? copy.badge}</span>
      </div>
      <div className="relative grid gap-2 px-6 pt-1 pb-6">
        <Heading className="text-[24px] leading-tight font-semibold tracking-[-0.03em]">{title ?? copy.title}</Heading>
        <p className="text-[14.5px] leading-relaxed text-[#d8cfc6]">{text ?? copy.text}</p>
        <p className="mt-2 text-[18px] font-semibold tracking-[-0.01em]">{price ?? copy.price}</p>
        {act && (
          <a
            href={act.href}
            className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-[#f7f2ec] px-6 text-[15px] font-medium text-[#07050b] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7f2ec]"
          >
            {act.label}
          </a>
        )}
      </div>
    </article>
  );
}
