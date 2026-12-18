"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LightRails, type LightRailsProps } from "./light-rails";

export type LightRailsPosterProps = {
  kicker?: string;
  title?: string;
  date?: string;
  /** The ISO form of the date, for the time element. */
  dateTime?: string;
  place?: string;
  lines?: string[];
  light?: Omit<LightRailsProps, "children" | "className">;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: { kicker: "Rencontres du design", title: "Lumières de Cotonou", date: "14 – 16 mai 2027", place: "Institut français, Cotonou", lines: ["Conférences", "Ateliers", "Projections"] },
  en: { kicker: "Design meetings", title: "Cotonou lights", date: "14 – 16 May 2027", place: "Institut français, Cotonou", lines: ["Talks", "Workshops", "Screenings"] },
};

/** A 4:5 poster: the light in the upper part, the large title and the practical lines below. */
export function LightRailsPoster({ kicker, title, date, dateTime = "2027-05-14", place, lines, light, locale = "fr", className }: LightRailsPosterProps) {
  const copy = COPY[locale];
  const programme = lines ?? copy.lines;
  return (
    <article className={cn("relative isolate flex aspect-[4/5] w-full flex-col overflow-hidden bg-[#0c0507] text-[#fbf4ea] [container-type:inline-size]", className)}>
      <LightRails {...(light?.preset ? light : { preset: "soleil-levant", y: 0.55, spread: 0.7, ...light })} className="absolute inset-0" />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(12 5 7 / 0.82) 0%, rgb(12 5 7 / 0.35) 13%, transparent 24%, transparent 36%, rgb(12 5 7 / 0.78) 56%, rgb(12 5 7 / 0.96) 72%)" }} />
      <header className="relative flex items-start justify-between gap-4 p-[6cqw] font-mono text-[max(11px,2.6cqw)] tracking-[0.12em] uppercase">
        <span>{kicker ?? copy.kicker}</span>
        <span aria-hidden="true">N° 04</span>
      </header>
      <div className="relative mt-auto grid gap-[3cqw] p-[6cqw]">
        <h2 className="text-[max(30px,12.5cqw)] leading-[0.92] font-semibold tracking-[-0.045em] text-balance">{title ?? copy.title}</h2>
        <div className="grid gap-[1.2cqw] border-t border-[#fbf4ea]/30 pt-[3cqw] text-[max(13px,3.6cqw)] leading-snug">
          <p className="font-medium">{dateTime ? <time dateTime={dateTime}>{date ?? copy.date}</time> : (date ?? copy.date)}</p>
          <p className="text-[#e9dccd]">{place ?? copy.place}</p>
        </div>
        <ul className="flex flex-wrap gap-x-[3cqw] gap-y-1 font-mono text-[max(11px,2.6cqw)] tracking-[0.08em] text-[#e9dccd] uppercase">
          {programme.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
