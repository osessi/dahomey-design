import { getLocale, getTranslations } from "next-intl/server";
import { getLabel } from "@/i18n/labels";
import { localizedPath, type Locale } from "@/i18n/locales";
import type { UsageNav } from "@/lib/usage/server";
import { USAGE_ICONS } from "@/components/site/usage-icons";
import { SlantMorphButton } from "@/components/dahomey/ui/slant-morph-button";
import { Frame, GlowTile, OutlineButton, SectionHeading, type Tone } from "@/components/chrome/parts";
import { Section } from "./section";

const TONES: Tone[] = ["primary", "brand2", "brand3"];
type BlurbId = "blocs-ecrans" | "composants" | "animations" | "graphiques-cartes" | "illustrations-avatars" | "ressources";

/** The six universes, every rubric one click away. */
export async function Catalogue({ nav, catalogueHref, fmt }: { nav: UsageNav; catalogueHref: string; fmt: (n: number) => string }) {
  const t = await getTranslations("home.catalogue");
  const locale = (await getLocale()) as Locale;
  const label = await getLabel(locale);
  const local = (href: string) => (href.startsWith("/") ? localizedPath(href, locale) : href);
  const total = fmt(nav.total);
  const subCount = nav.sections.reduce((n, s) => n + s.subs.length, 0);
  return (
    <Section id="catalogue">
      <SectionHeading
        id="catalogue-title"
        eyebrow={[t("eyebrow"), t("eyebrowItems", { total }), t("eyebrowSubs", { count: subCount })]}
        title={t("title")}
        accent={t("accent")}
        sub={t("sub", { sections: nav.sections.length, subs: subCount })}
      />
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {nav.universes.map((u, i) => {
          const I = USAGE_ICONS[u.icon];
          const sections = nav.sections.filter((s) => s.universe === u.id);
          const first = sections[0]?.subs[0]?.href ?? "#";
          // Four rows: the rubrics, or, for a universe with few rubrics, its largest sub-sections.
          const pool =
            sections.length >= 4
              ? sections.map((s) => ({ id: s.id, label: s.label, count: s.count, href: s.subs[0]?.href ?? first }))
              : sections.flatMap((s) => s.subs.map((sub) => ({ id: sub.id, label: sub.label, count: sub.count, href: sub.href }))).sort((a, b) => b.count - a.count);
          const shown = pool.slice(0, 4);
          const rest = pool.slice(4);
          const name = label(u.label, u.id);
          return (
            <li key={u.id} className="group">
              <Frame className="h-full" innerClassName="flex h-full flex-col gap-5 p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <GlowTile tone={TONES[i % 3]} size={46}>
                    {I ? <I /> : null}
                  </GlowTile>
                  <span className="text-end">
                    <span className="dd-title block text-[28px] leading-none text-foreground tabular-nums">{fmt(u.count)}</span>
                    <span className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{u.id === "ressources" ? t("resources") : t("items")}</span>
                  </span>
                </div>
                <div>
                  <h3 className="text-[20px] font-normal tracking-[-0.02em] text-foreground">{name}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/70">{t(`blurb.${u.id as BlurbId}`)}</p>
                </div>
                <ul className="dd-index">
                  {shown.map((s) => (
                    <li key={s.id}>
                      <a href={local(s.href)}>
                        {label(s.label, s.id)}
                        <b>{fmt(s.count)}</b>
                      </a>
                    </li>
                  ))}
                  {rest.length > 0 && (
                    <li>
                      <a href={local(rest[0].href)}>
                        <span className="text-muted-foreground">{sections.length >= 4 ? t("moreRubrics", { count: rest.length }) : t("moreSubs", { count: rest.length })}</span>
                        <b>{fmt(rest.reduce((n, r) => n + r.count, 0))}</b>
                      </a>
                    </li>
                  )}
                </ul>
                <OutlineButton href={local(first)} size="sm" className="mt-auto self-start">
                  {t("open", { name: locale === "de" ? name : name.toLowerCase() })}
                </OutlineButton>
              </Frame>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col items-center gap-4">
        <SlantMorphButton href={local(catalogueHref)}>{t("explore", { total })}</SlantMorphButton>
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          {t("orSearch")} · <kbd className="text-foreground">⌘K</kbd>
        </p>
      </div>
    </Section>
  );
}
