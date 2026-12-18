"use client";

import { useTranslations } from "next-intl";
import { BookOpen } from "lucide-react";
import { useLocalHref } from "@/i18n/use-local-href";
import { FaSign } from "@/registry/dahomey/ui/fa-sign";
import { SlantMorphButton } from "@/components/dahomey/ui/slant-morph-button";
import { OutlineButton } from "./parts";

/** The 404 message, in the visitor's language, with the two ways back. */
export function NotFoundContent() {
  const t = useTranslations("notFound");
  const local = useLocalHref();
  return (
    <main className="relative z-[1] mx-auto grid w-full max-w-[1216px] flex-1 place-content-center justify-items-center px-6 pt-40 pb-24 text-center max-sm:px-4 max-sm:pt-28">
      <p className="dd-eyebrow mb-6 flex items-center justify-center gap-2.5 pb-2 font-mono text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
        <FaSign sign={0b10110010} size={11} className="text-primary" />
        404
      </p>
      <h1 className="dd-title max-w-[760px] text-[44px] leading-[1.04] text-foreground max-sm:text-[32px]">{t("title")}</h1>
      <p className="mt-4 mb-9 max-w-[520px] text-pretty text-base text-foreground/70 max-sm:text-[15px]">{t("lead")}</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <SlantMorphButton href={local("/")}>{t("home")}</SlantMorphButton>
        <OutlineButton href={local("/docs")} icon={<BookOpen />}>
          {t("docs")}
        </OutlineButton>
      </div>
    </main>
  );
}
