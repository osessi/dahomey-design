import { getTranslations } from "next-intl/server";
import { SlantMorphButton } from "@/components/dahomey/ui/slant-morph-button";
import { OutlineButton } from "@/components/chrome/parts";
import { IfaStage } from "./ifa-stage";
import { Telemetry } from "./telemetry";

export type HeroCounts = { total: number; icons: number; resources: number };

/** The first screen: a framed field with the message, Ifa, then the real counts of the registry. */
export async function Hero({ counts, catalogueHref, fmt }: { counts: HeroCounts; catalogueHref: string; fmt: (n: number) => string }) {
  const t = await getTranslations("home.hero");
  const total = fmt(counts.total);
  return (
    <section id="top" aria-labelledby="hero-title" className="px-3 pt-3 max-sm:px-2 max-sm:pt-2">
      <div className="relative flex min-h-[calc(100svh-24px)] flex-col overflow-hidden rounded-[22px] bg-surface-1 transition-colors duration-400 max-sm:min-h-0 max-sm:rounded-[16px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(color-mix(in_srgb,var(--foreground)_12%,transparent)_0.8px,transparent_1.2px)] [background-size:14px_14px]"
        />
        <div aria-hidden="true" className="dd-grain" />
        <div className="relative mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-10 px-5 pt-[104px] pb-10 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:pt-[108px] lg:pb-8">
          <div className="min-w-0">
            <p className="dd-badge text-[13px] font-medium text-foreground">
              <span className="home-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
              {t("soon")}
              <span aria-hidden="true" className="h-3 w-px bg-[var(--tk-rule)]" />
              <span className="font-mono text-[12px]">v0.1</span>
              <span aria-hidden="true" className="h-3 w-px bg-[var(--tk-rule)]" />
              {t("registry")} <span className="font-mono text-[12px] text-(--dd-ink)">@dahomey</span>
            </p>
            <h1 id="hero-title" className="dd-title mt-7 text-[48px] leading-[1.0] text-foreground sm:text-[68px] lg:text-[84px]">
              {t.rich("title", { br: () => <br />, accent: (chunks) => <span className="dd-accent">{chunks}</span> })}
            </h1>
            <p className="mt-7 max-w-[560px] text-pretty text-[17px] leading-relaxed font-medium text-foreground/70 sm:text-[18.5px]">
              {t.rich("lead", { total, icons: fmt(counts.icons), b: (chunks) => <b className="font-medium text-foreground">{chunks}</b> })}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-4">
              <SlantMorphButton href={catalogueHref}>{t("explore", { total })}</SlantMorphButton>
              <OutlineButton href="#composants">{t("how")}</OutlineButton>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase">
              <span>{t("mit")}</span>
              <span aria-hidden="true" className="size-1 rotate-45 bg-primary" />
              <span>{t("shadcn")}</span>
              <span aria-hidden="true" className="size-1 rotate-45 bg-primary" />
              <span>React 19 · Tailwind v4</span>
            </p>
          </div>
          <div className="dd-hero-stage min-w-0">
            <IfaStage />
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <Telemetry
            cells={[
              { label: t("items"), value: counts.total, detail: t("itemsDetail"), fill: 100 },
              { label: t("icons"), value: counts.icons, detail: t("iconsDetail"), fill: 100 },
              { label: t("resources"), value: counts.resources, detail: t("resourcesDetail"), fill: 100 },
              { label: t("price"), value: 0, prefix: t("pricePrefix"), suffix: t("priceSuffix"), detail: t("priceDetail"), fill: 100 },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
