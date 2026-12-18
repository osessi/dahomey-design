"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Blocks, Boxes, Code2, LifeBuoy, Palette, RefreshCw, Sparkles, SwatchBook } from "lucide-react";
import { useLocalHref } from "@/i18n/use-local-href";
import { cn } from "@/lib/utils";
import { ChamferCta } from "@/components/dahomey/ui/chamfer-cta";
import { Frame, GlowTile, type Tone } from "@/components/chrome/parts";

/* ---------- Pro: the two plans, free and Pro ---------- */

type Feature = { icon: ReactNode; tone: Tone; title: string; text: string };

function PlanRow({
  name,
  icon,
  value,
  unit,
  note,
  text,
  cta,
  features,
  header,
  highlight = false,
  waitlist,
}: {
  name: string;
  icon: ReactNode;
  value: ReactNode;
  unit?: string;
  note: string;
  text: string;
  cta: ReactNode;
  features: Feature[];
  header: string;
  highlight?: boolean;
  /** The mark of the Pro row. */
  waitlist?: string;
}) {
  return (
    <Frame innerClassName={cn("grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]", highlight && "dahomey-silver")}>
      <div className="relative flex flex-col gap-4 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className={cn("grid size-8 place-items-center rounded-md", highlight ? "bg-primary text-primary-foreground" : "text-(--dd-ink)")}>{icon}</span>
          <span className="text-[19px] font-normal tracking-[-0.02em] text-foreground">{name}</span>
          {waitlist && <span className="ms-auto font-mono text-[11px] tracking-[0.08em] text-(--dd-ink) uppercase">{waitlist}</span>}
        </div>
        <div className="dd-title mt-2 flex items-baseline gap-2 text-[56px] leading-none text-foreground max-sm:text-[44px]">
          {value}
          {unit && <span className="text-[14px] font-normal tracking-normal text-muted-foreground">{unit}</span>}
        </div>
        <p className="text-[13px] text-muted-foreground">{note}</p>
        <p className="max-w-[380px] text-[15px] leading-relaxed text-foreground/75">{text}</p>
        <div className="mt-2">{cta}</div>
      </div>
      <div className="border-[var(--tk-line)] p-6 max-md:border-t sm:p-8 md:border-l">
        <p className="mb-5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{header}</p>
        <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {features.map((f, i) => (
            <li key={f.title} className="group flex items-start gap-3">
              <GlowTile tone={f.tone} size={36}>
                {f.icon}
              </GlowTile>
              <span className="min-w-0">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-mono text-[10.5px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <b className="text-[14.5px] font-medium text-foreground">{f.title}</b>
                </span>
                <span className="mt-1 block text-[13px] leading-snug text-foreground/65">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

export function Plans({ total, themes, catalogueHref }: { total: string; themes: number; catalogueHref: string }) {
  const t = useTranslations("home.plans");
  const local = useLocalHref();
  return (
    <div className="grid gap-5">
      <PlanRow
        name="Dahomey"
        icon={<Blocks className="size-4" />}
        value={t("price")}
        unit={t("forever")}
        note={t("freeNote")}
        text={t("freeText", { total, themes })}
        cta={
          <ChamferCta href={local(catalogueHref)} size="sm">
            {t("exploreCatalogue")}
          </ChamferCta>
        }
        header={t("included")}
        features={[
          { icon: <Boxes />, tone: "primary", title: t("f1Title"), text: t("f1") },
          { icon: <Sparkles />, tone: "brand2", title: t("f2Title"), text: t("f2") },
          { icon: <SwatchBook />, tone: "brand3", title: t("f3Title", { themes }), text: t("f3") },
          { icon: <Code2 />, tone: "primary", title: t("f4Title"), text: t("f4") },
        ]}
      />
      <PlanRow
        highlight
        name="Dahomey Pro"
        icon={<Sparkles className="size-4" />}
        waitlist={t("waitlist")}
        value={t("soon")}
        note={t("waitlistOpen")}
        text={t("proText")}
        cta={
          <ChamferCta href={local("/pro")} tone="accent" size="sm">
            {t("join")}
          </ChamferCta>
        }
        header={t("plus")}
        features={[
          { icon: <Palette />, tone: "primary", title: t("p1Title"), text: t("p1") },
          { icon: <Blocks />, tone: "brand2", title: t("p2Title"), text: t("p2") },
          { icon: <RefreshCw />, tone: "brand3", title: t("p3Title"), text: t("p3") },
          { icon: <LifeBuoy />, tone: "primary", title: t("p4Title"), text: t("p4") },
        ]}
      />
    </div>
  );
}

