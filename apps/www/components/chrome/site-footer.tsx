"use client";

import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { useLocalHref } from "@/i18n/use-local-href";
import { AUTHOR_URL, GITHUB_URL } from "@/lib/site/github";
import { cn } from "@/lib/utils";
import { TicketFooter } from "@/components/dahomey/blocks/ticket-footer";
import { HOME_CHAPTERS, type ChromeData } from "./data";
import { FooterExtras } from "./footer-extras";
import { homeAnchor, useFormat } from "./use-format";

/**
 * The site's footer, on every page: the ticket (brand, chapters, the library, the project, the
 * live count of the registry) with the repository card and the ways to reach the project.
 */
export function SiteFooter({ data, className }: { data: ChromeData; className?: string }) {
  const t = useTranslations("site.footer");
  const chapters = useTranslations("home.chapter");
  const label = useLabel();
  const local = useLocalHref();
  const { number } = useFormat();
  const total = number(data.total);
  const anchor = (id: string) => homeAnchor(local, id);
  return (
    // A div: the ticket is the <footer> landmark itself.
    <div data-site-footer="" className={cn("relative z-[1]", className)}>
      <TicketFooter
        brand="Dahomey Design"
        wordmark="DAHOMEY"
        company="Sêssi Olivier KAKPO"
        sections={HOME_CHAPTERS.map((id) => ({ label: chapters(id), href: anchor(id) }))}
        sectionsLabel={chapters("label")}
        eyebrow={[t("eyebrow1"), t("eyebrow2"), t("eyebrow3")]}
        headline={[t("headline1"), t("headline2")]}
        description={t("description", { total, themes: data.themes })}
        cta={{ label: t("explore", { total }), href: local(data.catalogueHref) }}
        linkGroups={[
          {
            title: t("library"),
            links: data.universes.map((u) => ({ label: label(u.label, u.id), href: local(u.href) })),
          },
          {
            title: t("project"),
            links: [
              { label: t("docs"), href: local("/docs") },
              { label: t("themes"), href: anchor("themes") },
              { label: "Dahomey Pro", href: local("/pro") },
              { label: "GitHub", href: GITHUB_URL },
              { label: t("contact"), href: "#contact" },
              { label: t("privacy"), href: local("/confidentialite") },
            ],
          },
        ]}
        statusLabels={[t("online"), t("paused")]}
        statusCaption={t("statusCaption")}
        count={data.total}
        countLabel={t("countLabel")}
        rate={0}
        sideExtra={<FooterExtras version={t("version")} />}
        blurb={t("blurb")}
        legal={[{ label: t("licence") }, { label: t("createdBy"), href: AUTHOR_URL }, { label: t("privacy"), href: local("/confidentialite") }]}
      />
    </div>
  );
}
