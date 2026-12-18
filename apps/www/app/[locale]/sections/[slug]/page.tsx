import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { SectionDemo } from "@/components/sections/section-demos";
import { SectionShell } from "@/components/sections/section-shell";
import { CopyButton } from "@/components/site/copy-button";
import { A11yList, ApiTable } from "@/components/site/item-sections";
import { sectionDemoData } from "@/lib/sections/demo-data";
import { SECTION_GROUPS, SECTION_ITEMS, sectionHref } from "@/lib/sections/items";
import { SETUP_HREF, installCommand } from "@/lib/site/install";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, SECTION_ITEMS.map((i) => ({ slug: i.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/sections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = SECTION_ITEMS.find((i) => i.slug === slug);
  return item ? { title: `${item.title} · Sections marketing`, description: item.lead } : {};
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

export default async function SectionItemPage({ params }: PageProps<"/[locale]/sections/[slug]">) {
  const { slug } = await params;
  const index = SECTION_ITEMS.findIndex((i) => i.slug === slug);
  if (index < 0) notFound();
  const item = SECTION_ITEMS[index];
  const prev = SECTION_ITEMS[(index - 1 + SECTION_ITEMS.length) % SECTION_ITEMS.length];
  const next = SECTION_ITEMS[(index + 1) % SECTION_ITEMS.length];
  const group = SECTION_GROUPS.find((g) => g.id === item.group)!;

  return (
    <SectionShell current={slug}>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          <Link href="/sections" className="hover:text-foreground">
            Sections marketing
          </Link>{" "}
          · {group.label}
        </p>
        <h1 className="mt-2 text-[30px] leading-tight font-semibold tracking-[-0.03em]">{item.title}</h1>
        <p className="mt-2 text-muted-foreground">{item.lead}</p>
      </header>

      <section aria-labelledby="apercu" className="mt-6 rounded-2xl bg-[var(--panel)] p-2 sm:p-3" data-testid="section-preview">
        {/* The demos carry their own h3 titles: this keeps the heading order h1 → h2 → h3. */}
        <h2 id="apercu" className="sr-only">
          Aperçu
        </h2>
        <SectionDemo slug={slug} data={sectionDemoData()} />
      </section>

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="installer" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5">
          <h2 id="installer" className="text-lg font-semibold tracking-[-0.02em]">
            Installer
          </h2>
          <Command text={installCommand("pnpm", slug)} label="Copier la commande" testId="section-install" />
          <p className="text-xs text-muted-foreground">
            Sans{" "}
            <Link href={SETUP_HREF} className="underline underline-offset-4 hover:text-foreground">
              déclarer le registre
            </Link>
            , par l&apos;adresse de l&apos;élément :
          </p>
          <Command text={installCommand("pnpm", slug, { url: true })} label="Copier la commande par URL" testId="section-install-url" />
          <p className="text-xs text-muted-foreground">
            Installé dans <code className="font-mono">components/dahomey/sections/</code>. {item.origin}
          </p>
        </section>
        <section aria-labelledby="utiliser" className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5">
          <h2 id="utiliser" className="text-lg font-semibold tracking-[-0.02em]">
            Utiliser
          </h2>
          <pre
            tabIndex={0}
            aria-label="Exemple d'utilisation"
            className="overflow-x-auto rounded-lg bg-surface-2 p-3.5 font-mono text-[12px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.usage}
          </pre>
        </section>
      </div>

      <section aria-labelledby="clavier" className="mt-10 grid gap-3">
        <h2 id="clavier" className="text-lg font-semibold tracking-[-0.02em]">
          Clavier et accessibilité
        </h2>
        <A11yList notes={item.a11y} />
      </section>

      <section aria-labelledby="api" className="mt-10 grid gap-3">
        <h2 id="api" className="text-lg font-semibold tracking-[-0.02em]">
          API
        </h2>
        <ApiTable props={item.api} />
      </section>

      <nav aria-label="Autres sections" className="mt-10 flex justify-between gap-3 text-sm">
        <Link href={sectionHref(prev.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={sectionHref(next.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {next.title} →
        </Link>
      </nav>
    </SectionShell>
  );
}
