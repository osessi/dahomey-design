import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { ComplianceLmsDemo } from "@/components/compliance-lms/demos";
import { ComplianceLmsShell } from "@/components/compliance-lms/shell";
import { CopyButton } from "@/components/site/copy-button";
import { A11yList, ApiTable } from "@/components/site/item-sections";
import { COMPLIANCE_LMS_ITEMS, COMPLIANCE_LMS_SECTIONS, complianceLmsHref } from "@/lib/compliance-lms/items";
import { SETUP_HREF, installCommand } from "@/lib/site/install";
import { itemParams } from "@/i18n/static";

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return itemParams(params, COMPLIANCE_LMS_ITEMS.map((i) => ({ slug: i.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/conformite-formation/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = COMPLIANCE_LMS_ITEMS.find((i) => i.slug === slug);
  return item ? { title: `${item.title} · Conformité et formation`, description: item.lead } : {};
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

export default async function ComplianceLmsItemPage({ params }: PageProps<"/[locale]/conformite-formation/[slug]">) {
  const { slug } = await params;
  const index = COMPLIANCE_LMS_ITEMS.findIndex((i) => i.slug === slug);
  if (index < 0) notFound();
  const item = COMPLIANCE_LMS_ITEMS[index];
  const prev = COMPLIANCE_LMS_ITEMS[(index - 1 + COMPLIANCE_LMS_ITEMS.length) % COMPLIANCE_LMS_ITEMS.length];
  const next = COMPLIANCE_LMS_ITEMS[(index + 1) % COMPLIANCE_LMS_ITEMS.length];
  const section = COMPLIANCE_LMS_SECTIONS.find((s) => s.id === item.section)!;

  return (
    <ComplianceLmsShell current={slug}>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          <Link href="/conformite-formation" className="hover:text-foreground">
            Conformité et formation
          </Link>{" "}
          · {section.label}
        </p>
        <h1 className="mt-2 text-[30px] leading-tight font-semibold tracking-[-0.03em]">{item.title}</h1>
        <p className="mt-2 text-muted-foreground">{item.lead}</p>
      </header>

      <section aria-label="Aperçu" className="mt-6 rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid="cl-preview">
        <ComplianceLmsDemo slug={slug} />
      </section>

      <div className="mt-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="installer" className="grid min-w-0 content-start gap-2.5">
          <h2 id="installer" className="text-lg font-semibold tracking-[-0.02em]">
            Installer
          </h2>
          <Command text={installCommand("pnpm", slug)} label="Copier la commande" testId="cl-install" />
          <p className="text-xs text-muted-foreground">
            Sans{" "}
            <Link href={SETUP_HREF} className="underline underline-offset-4 hover:text-foreground">
              déclarer le registre
            </Link>
            , par l&apos;adresse de l&apos;élément :
          </p>
          <Command text={installCommand("pnpm", slug, { url: true })} label="Copier la commande par URL" testId="cl-install-url" />
          <p className="text-xs text-muted-foreground">
            Installé dans <code className="font-mono">components/dahomey/{item.folder}/</code>. Dépendances : {item.installs}.
          </p>
        </section>
        <section aria-labelledby="utiliser" className="grid min-w-0 content-start gap-2.5">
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

      {item.security && (
        <section aria-labelledby="securite" className="mt-10 grid gap-3">
          <h2 id="securite" className="text-lg font-semibold tracking-[-0.02em]">
            Sécurité
          </h2>
          <A11yList notes={item.security} />
        </section>
      )}

      <section aria-labelledby="api" className="mt-10 grid gap-3">
        <h2 id="api" className="text-lg font-semibold tracking-[-0.02em]">
          API
        </h2>
        <ApiTable props={item.api} />
      </section>

      <nav aria-label="Autres composants de conformité et de formation" className="mt-10 flex justify-between gap-3 text-sm">
        <Link href={complianceLmsHref(prev.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          ← {prev.title}
        </Link>
        <Link href={complianceLmsHref(next.slug)} className="rounded-lg bg-surface-1 px-3 py-2 text-right text-muted-foreground hover:text-foreground">
          {next.title} →
        </Link>
      </nav>
    </ComplianceLmsShell>
  );
}
