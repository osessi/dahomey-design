import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getLabel } from "@/i18n/labels";
import { isLocale } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/metadata";
import { cn } from "@/lib/utils";
import { CircuitToc } from "@/components/site/circuit-toc";
import { SilverBadge } from "@/components/site/nav-item";
import { mdxComponents } from "@/components/site/mdx";
import { guideToc } from "@/lib/site/guide-toc";
import { source } from "@/lib/source";
import "@/components/site/item-page.css";
import "./guide.css";

export default async function DocPage({ params }: PageProps<"/[locale]/docs/[[...slug]]">) {
  const { slug, locale } = await params;
  const page = source.getPage(slug);
  if (!page || !isLocale(locale)) notFound();
  setRequestLocale(locale);
  const tr = await getLabel(locale);
  const Body = page.data.body;

  const toc = guideToc(page.data.toc);

  return (
    // The article is centred between the sidebar and the circuit, as on the item pages.
    <div
      className={cn(
        "dh-guide mx-auto grid max-w-[1180px] gap-14 px-1 pt-9 pb-36 sm:px-3.5",
        toc.length > 0 && "lg:grid-cols-[minmax(0,1fr)_230px]",
      )}
    >
      <main className="mx-auto w-full max-w-[760px] min-w-0">
        <div className="mb-3.5 flex items-center gap-2">
          <span className="text-xs text-[var(--faint)]">{tr("Démarrer")}</span>
          {page.data.badge && <SilverBadge kind={page.data.badge} />}
        </div>
        <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-[40px]">
          {page.data.title}
        </h1>
        {page.data.description && (
          <p className="mt-3 mb-8 max-w-[620px] text-base text-muted-foreground">{page.data.description}</p>
        )}
        <div className="dh-prose">
          <Body components={mdxComponents} />
        </div>
      </main>
      {toc.length > 0 && (
        <aside className="hidden lg:block">
          <div className="sticky top-[100px]">
            <CircuitToc entries={toc} />
          </div>
        </aside>
      )}
    </div>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({ params }: PageProps<"/[locale]/docs/[[...slug]]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const page = source.getPage(slug);
  if (!page || !isLocale(locale)) notFound();
  const tr = await getLabel(locale);
  return pageMetadata(locale, page.url, { title: tr(page.data.title), description: page.data.description });
}
