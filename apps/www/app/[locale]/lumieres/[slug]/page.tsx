import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { LumiereDemo } from "@/components/lumieres/lumiere-demos";
import { LumieresShell } from "@/components/lumieres/lumieres-shell";
import { CopyButton } from "@/components/site/copy-button";
import { A11yList, ApiTable } from "@/components/site/item-sections";
import { LUMIERE_ITEMS, LUMIERE_SECTIONS, lumiereCopy, lumiereHref } from "@/lib/lumieres/items";
import { SETUP_HREF, installCommand } from "@/lib/site/install";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, LUMIERE_ITEMS.map((i) => ({ slug: i.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/lumieres/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const item = LUMIERE_ITEMS.find((i) => i.slug === slug);
  if (!item) return {};
  const copy = lumiereCopy(item, locale);
  return { title: `${copy.title} · ${locale === "fr" ? "Lumières" : "Light"}`, description: copy.lead };
}

function Command({ text, label, testId }: { text: string; label: string; testId: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-surface-2 py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid={testId}>
        {text}
      </code>
      <CopyButton text={text} label={label} compact />
    </div>
  );
}

export default async function LumiereItemPage({ params }: PageProps<"/[locale]/lumieres/[slug]">) {
  const { slug, locale } = await params;
  const fr = locale === "fr";
  const index = LUMIERE_ITEMS.findIndex((i) => i.slug === slug);
  if (index < 0) notFound();
  const item = LUMIERE_ITEMS[index];
  const copy = lumiereCopy(item, locale);
  const prev = LUMIERE_ITEMS[(index - 1 + LUMIERE_ITEMS.length) % LUMIERE_ITEMS.length];
  const next = LUMIERE_ITEMS[(index + 1) % LUMIERE_ITEMS.length];
  const section = LUMIERE_SECTIONS.find((s) => s.id === item.section)!;

  return (
    <LumieresShell current={slug} locale={locale}>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          <Link href="/lumieres" className="hover:text-foreground">
            {fr ? "Lumières" : "Light"}
          </Link>{" "}
          · {fr ? section.label : section.en}
        </p>
        <h1 className="mt-2 text-[30px] leading-tight font-semibold tracking-[-0.03em]">{copy.title}</h1>
        <p className="mt-2 text-muted-foreground">{copy.lead}</p>
      </header>

      <section aria-label={fr ? "Aperçu" : "Preview"} className="mt-6 rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid="lumiere-preview">
        <LumiereDemo slug={slug} locale={locale} />
      </section>

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="installer" className="grid min-w-0 content-start gap-2.5">
          <h2 id="installer" className="text-lg font-semibold tracking-[-0.02em]">
            {fr ? "Installer" : "Install"}
          </h2>
          <Command text={installCommand("pnpm", slug)} label={fr ? "Copier la commande" : "Copy the command"} testId="lumiere-install" />
          <p className="text-xs text-muted-foreground">
            {fr ? "Sans " : "Without "}
            <Link href={SETUP_HREF} className="underline underline-offset-4 hover:text-foreground">
              {fr ? "déclarer le registre" : "declaring the registry"}
            </Link>
            {fr ? ", par l'adresse de l'élément :" : ", by the item's address:"}
          </p>
          <Command text={installCommand("pnpm", slug, { url: true })} label={fr ? "Copier la commande par URL" : "Copy the command by URL"} testId="lumiere-install-url" />
          <p className="text-xs text-muted-foreground">
            {fr ? "Installé dans " : "Installed in "}
            <code className="font-mono">components/dahomey/lumieres/</code>. {copy.origin}
          </p>
          {item.section === "rails" && (
            <p className="text-xs text-muted-foreground">
              <Link href="/outils/lumiere" className="font-medium text-foreground underline underline-offset-4">
                {fr ? "Régler la lumière dans le studio" : "Tune the light in the studio"}
              </Link>
              {fr ? " : le studio copie le JSX avec tes props." : ": the studio copies the JSX with your props."}
            </p>
          )}
        </section>
        <section aria-labelledby="utiliser" className="grid min-w-0 content-start gap-2.5">
          <h2 id="utiliser" className="text-lg font-semibold tracking-[-0.02em]">
            {fr ? "Utiliser" : "Use"}
          </h2>
          <pre
            tabIndex={0}
            aria-label={fr ? "Exemple d'utilisation" : "Usage example"}
            className="overflow-x-auto rounded-lg bg-surface-2 p-3.5 font-mono text-[12px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.usage}
          </pre>
        </section>
      </div>

      <section aria-labelledby="clavier" className="mt-10 grid gap-3">
        <h2 id="clavier" className="text-lg font-semibold tracking-[-0.02em]">
          {fr ? "Clavier et accessibilité" : "Keyboard and accessibility"}
        </h2>
        <A11yList notes={copy.a11y} />
      </section>

      <section aria-labelledby="api" className="mt-10 grid gap-3">
        <h2 id="api" className="text-lg font-semibold tracking-[-0.02em]">
          API
        </h2>
        <ApiTable props={copy.api} />
      </section>

      <nav aria-label={fr ? "Autres éléments de lumière" : "Other light items"} className="mt-10 flex justify-between gap-3 text-sm">
        <Link href={lumiereHref(prev.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {lumiereCopy(prev, locale).title}
        </Link>
        <Link href={lumiereHref(next.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {lumiereCopy(next, locale).title} →
        </Link>
      </nav>
    </LumieresShell>
  );
}
