import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/i18n/metadata";
import { intlLocale, isLocale, localizedPath } from "@/i18n/locales";
import { usageNav } from "@/lib/usage/server";
import { countByCategory, getItems } from "@/lib/registry";
import { PRESET_IDS } from "@/lib/theme/presets";
import { Toaster } from "@/registry/dahomey/ui/toast";
import { SectionHeading } from "@/components/chrome/parts";
import { SiteFrame } from "@/components/chrome/site-frame";
import { HOME_CHAPTERS } from "@/components/chrome/data";
import { Catalogue } from "@/components/home/catalogue";
import { ChapterRail } from "@/components/home/chapter-rail";
import { Closing } from "@/components/home/closing";
import { Hero } from "@/components/home/hero";
import { Journey } from "@/components/home/journey";
import { Plans } from "@/components/home/plans";
import { Section } from "@/components/home/section";
import { Signatures } from "@/components/home/signatures";
import { ThemePanel } from "@/components/home/theme-panel";
import "@/components/home/home.css";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata(locale, "/", { title: t("homeTitle"), description: t("homeDescription") });
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tag = intlLocale(locale);
  const fmt = (n: number) => n.toLocaleString(tag);
  const nav = usageNav();
  const items = getItems();
  const counts = countByCategory();
  const total = fmt(nav.total);
  const catalogueHref = nav.sections[0]?.subs[0]?.href ?? "/docs";
  const subs = nav.sections.flatMap((s) => s.subs);
  const icons = subs.find((s) => s.id === "res-icones")?.count ?? 0;
  // The resources universe counts the icons too: shown apart, they leave the rest.
  const resources = (nav.universes.find((u) => u.id === "ressources")?.count ?? 0) - icons;
  const universes = nav.universes.map((u) => ({
    id: u.id,
    label: u.label,
    count: u.count,
    href: nav.sections.find((s) => s.universe === u.id)?.subs[0]?.href ?? catalogueHref,
  }));
  const chapters = HOME_CHAPTERS.map((id) => ({ id, label: t(`chapter.${id}`) }));

  return (
    <SiteFrame
      className="home"
      before={
        <a href="#catalogue" className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t("skip")}
        </a>
      }
    >
      <ChapterRail chapters={chapters} />
      <main className="relative z-[1]">
        <Hero counts={{ total: nav.total, icons, resources }} catalogueHref={localizedPath(catalogueHref, locale)} fmt={fmt} />

        <Catalogue nav={nav} catalogueHref={catalogueHref} fmt={fmt} />

        <Section id="signatures">
          <SectionHeading id="signatures-title" eyebrow={t("signatures.eyebrow")} title={t("signatures.title")} accent={t("signatures.accent")} sub={t("signatures.sub")} />
          <Signatures fresh={items.filter((i) => i.isNew).map((i) => i.name)} />
        </Section>

        <Section id="composants">
          <SectionHeading
            id="composants-title"
            eyebrow={[t("how.eyebrow"), t("journey.find"), t("journey.try"), t("journey.install"), t("journey.adapt")]}
            title={t("how.title")}
            accent={t("how.accent")}
            sub={t("how.sub")}
          />
          <Journey total={total} essentials={counts.formulaires + counts.affichage} universes={universes} catalogueHref={catalogueHref} />
        </Section>

        <Section id="themes">
          <SectionHeading
            id="themes-title"
            eyebrow={t("themes.eyebrow")}
            title={t("themes.title")}
            accent={t("themes.accent")}
            sub={t.rich("themes.sub", { code: (chunks) => <span className="font-mono text-foreground">{chunks}</span> })}
          />
          <ThemePanel />
        </Section>

        <Section id="pro">
          <SectionHeading id="pro-title" eyebrow="Dahomey Pro" title={t("pro.title")} accent={t("pro.accent")} sub={t("pro.sub")} />
          <Plans total={total} themes={PRESET_IDS.length} catalogueHref={catalogueHref} />
        </Section>

        <section aria-labelledby="closing-title" className="relative px-5 pt-8 pb-24 sm:px-8 sm:pb-28">
          <div className="mx-auto w-full max-w-[1160px]">
            <Closing total={total} catalogueHref={catalogueHref} />
          </div>
        </section>
      </main>
      <Toaster />
    </SiteFrame>
  );
}
