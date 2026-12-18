"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LightRails, type LightRailsProps } from "./light-rails";

export type LightRailsReportCoverProps = {
  label?: string;
  title?: string;
  subtitle?: string;
  organisation?: string;
  year?: string;
  reference?: string;
  as?: "h1" | "h2";
  light?: Omit<LightRailsProps, "children" | "className">;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: { label: "Rapport annuel", title: "L'eau à Cotonou", subtitle: "Accès, qualité et usages dans les quartiers lacustres", organisation: "Observatoire urbain du littoral", year: "2026", reference: "OUL-RA-2026" },
  en: { label: "Annual report", title: "Water in Cotonou", subtitle: "Access, quality and uses in the lakeside districts", organisation: "Coastal Urban Observatory", year: "2026", reference: "CUO-AR-2026" },
};

/** An A4 report cover on light paper: ink rails in the top part, the title block under them. */
export function LightRailsReportCover({ label, title, subtitle, organisation, year, reference, as: Heading = "h1", light, locale = "fr", className }: LightRailsReportCoverProps) {
  const copy = COPY[locale];
  return (
    <article className={cn("relative isolate flex aspect-[1/1.4142] w-full flex-col overflow-hidden bg-[#f4f1e8] text-[#15162a] [container-type:inline-size]", className)}>
      <div className="relative h-[46%] overflow-hidden">
        <LightRails {...(light?.preset ? light : { preset: "papier", y: 0.2, spread: 0.62, ...light })} className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: "linear-gradient(180deg, transparent, #f4f1e8)" }} />
      </div>
      <div className="relative flex flex-1 flex-col px-[8cqw] pt-[5cqw] pb-[7cqw]">
        <p className="font-mono text-[max(10px,2.3cqw)] tracking-[0.14em] text-[#3d50c4] uppercase">
          {label ?? copy.label} · {year ?? copy.year}
        </p>
        <Heading className="mt-[3cqw] text-[max(28px,9.5cqw)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance">{title ?? copy.title}</Heading>
        <p className="mt-[3cqw] max-w-[34ch] text-[max(13px,3.4cqw)] leading-snug text-[#3a3b4c] text-pretty">{subtitle ?? copy.subtitle}</p>
        <footer className="mt-auto flex items-end justify-between gap-4 border-t border-[#15162a]/20 pt-[3cqw] text-[max(10px,2.4cqw)]">
          <span className="font-medium">{organisation ?? copy.organisation}</span>
          <span className="font-mono tracking-[0.08em] text-[#4a4b5c]">{reference ?? copy.reference}</span>
        </footer>
      </div>
    </article>
  );
}
