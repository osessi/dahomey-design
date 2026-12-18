"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { useLocalHref } from "@/i18n/use-local-href";
import { ChamferCta } from "@/components/dahomey/ui/chamfer-cta";
import { TypedEyebrow } from "@/components/dahomey/motion/typed-eyebrow";
import { RevealTitle } from "@/components/dahomey/motion/reveal-title";
import { Frame, OutlineButton } from "@/components/chrome/parts";

/* ---------- Closing: the last call, and the five stages lit in turn ---------- */

const STAGES = ["stage1", "stage2", "stage3", "stage4", "stage5"] as const;
const STEP = 1.4;

export function Closing({ total, catalogueHref }: { total: string; catalogueHref: string }) {
  const t = useTranslations("home.closing");
  const local = useLocalHref();
  return (
    <Frame innerClassName="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(color-mix(in_srgb,var(--foreground)_14%,transparent)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="relative flex flex-col items-center gap-7 px-6 py-16 text-center sm:px-12 sm:py-20">
        <TypedEyebrow phrases={[t("eyebrow1"), t("eyebrow2"), t("eyebrow3")]} className="dd-eyebrow" />
        <RevealTitle
          id="closing-title"
          lines={[t("title1"), t("title2")]}
          className="dd-title dd-title-2 max-w-[900px] text-[40px] leading-[1.03] text-foreground sm:text-[56px] lg:text-[68px]"
        />
        <p className="max-w-[520px] text-[16px] leading-relaxed text-foreground/70">
          {t("lead")}
        </p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-7">
          <ChamferCta href={local(catalogueHref)} tone="accent">
            {t("explore", { total })}
          </ChamferCta>
          <OutlineButton href={local("/docs")}>{t("readDocs")}</OutlineButton>
        </div>
        <ol aria-label={t("stages")} className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {STAGES.map((s, i) => (
            <li
              key={s}
              className="dd-stage border border-[var(--tk-line)] px-3 py-1.5 font-mono text-[12px] font-medium text-muted-foreground"
              style={{ animationDelay: `${i * STEP}s`, "--total": `${STAGES.length * STEP}s` } as CSSProperties}
            >
              {t(s)}
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  );
}

