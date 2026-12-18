import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { notFound } from "next/navigation";
import { ItemAiRow } from "@/components/ai/ai-guide";
import { CircuitToc, type TocEntry } from "@/components/site/circuit-toc";
import { getItemDoc } from "@/components/site/item-docs";
import { ItemHeader } from "@/components/site/item-header";
import { A11yList, ApiTable, ItemSection, VariantList } from "@/components/site/item-sections";
import { demoSource, itemFiles, itemStack } from "@/components/site/item-source";
import { InstallTabs } from "@/components/site/install-tabs";
import { Preview } from "@/components/site/preview";
import { ProCard } from "@/components/site/pro-card";
import { ThemeCards } from "@/components/site/theme-cards";
import { getItem, getItems } from "@/lib/registry";
import { AUTHOR_URL, GITHUB_URL } from "@/lib/site/github";
import { displayTitle, itemHref } from "@/lib/site/nav";
import pkg from "@/package.json";
import "@/components/site/item-page.css";
import { itemParams } from "@/i18n/static";

const version = pkg.version.split(".").slice(0, 2).join(".");

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, getItems().map((item) => ({ name: item.name })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/docs/components/[name]">): Promise<Metadata> {
  const { name, locale } = await params;
  const item = getItem(name);
  if (!item || !isLocale(locale)) notFound();
  const doc = getItemDoc(name);
  return pageMetadata(locale, itemHref(name), { title: displayTitle(item), description: doc?.lead ?? item.description });
}

export default async function ItemPage({ params }: PageProps<"/[locale]/docs/components/[name]">) {
  const { name, locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("item");
  const item = getItem(name);
  if (!item) notFound();

  const doc = getItemDoc(name);
  const title = displayTitle(item);
  const [files, demo] = await Promise.all([itemFiles(name), demoSource(name)]);

  const toc: TocEntry[] = [
    { id: "apercu", label: t("preview") },
    { id: "installation", label: t("installation") },
    { id: "theme", label: t("theme") },
    ...(doc?.variants?.length ? [{ id: "variantes", label: t("variants") }] : []),
    ...(doc?.a11y?.length ? [{ id: "accessibilite", label: t("a11y") }] : []),
    ...(doc?.api?.length ? [{ id: "api", label: "API" }] : []),
  ];

  return (
    <div className="dh-item mx-auto grid max-w-[1180px] gap-14 px-3.5 pt-[34px] pb-[140px] lg:grid-cols-[minmax(0,1fr)_230px]">
      <main className="min-w-0">
        <section id="apercu" aria-label={t("preview")}>
          <ItemHeader
            item={item}
            title={title}
            lead={doc?.lead ?? item.description}
            version={version}
            stack={itemStack(name, doc?.stack)}
            sourcePath={files[0]?.path ?? ""}
            hasApi={Boolean(doc?.api?.length)}
          />
          <Preview name={name} source={demo.content} lines={demo.lines} file={demo.file} />
        </section>

        <ItemSection id="installation" title={t("installation")} sub={t("installationSub")}>
          <InstallTabs item={item} files={files.map(({ name, target, content, lines }) => ({ name, target, content, lines }))} />
          <ItemAiRow item={item} />
        </ItemSection>

        <ItemSection id="theme" title={t("theme")} sub={t("themeSub")}>
          <ThemeCards />
        </ItemSection>

        {doc?.variants?.length ? (
          <ItemSection id="variantes" title={t("variants")} sub={doc.variants.map((v) => v.name).join(" · ")}>
            <VariantList variants={doc.variants} />
          </ItemSection>
        ) : null}

        {doc?.a11y?.length ? (
          <ItemSection id="accessibilite" title={t("a11y")}>
            <A11yList notes={doc.a11y} />
          </ItemSection>
        ) : null}

        {doc?.api?.length ? (
          <ItemSection id="api" title="API" sub={doc.api.map((p) => p.prop).join(", ")}>
            <ApiTable props={doc.api} />
          </ItemSection>
        ) : null}

        <ProCard className="mt-14 lg:hidden" />

        <footer className="mt-16 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--faint)]">
          <span>{t("licence")}</span>
          <span aria-hidden="true">·</span>
          <span>
            {t("createdBy")}{" "}
            <a href={AUTHOR_URL} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
              Sêssi Olivier KAKPO
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <a href={`${GITHUB_URL}/issues`} className="hover:text-foreground">
            {t("report")}
          </a>
        </footer>
      </main>

      <aside className="hidden lg:block">
        <div className="sticky top-[100px] grid gap-7">
          <CircuitToc entries={toc} />
          <ProCard />
        </div>
      </aside>
    </div>
  );
}
