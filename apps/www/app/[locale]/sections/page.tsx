import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { SectionDemo } from "@/components/sections/section-demos";
import { SectionShell } from "@/components/sections/section-shell";
import { sectionDemoData } from "@/lib/sections/demo-data";
import { SECTION_GROUPS, SECTION_ITEMS, sectionHref } from "@/lib/sections/items";

export const metadata: Metadata = {
  title: "Sections marketing",
  description:
    "Héros à invite, vidéo de héros, estimateur de tarif, calculateur de revenus, roue d'intégrations, FAQ en conversation, fenêtre de contact, consentement aux cookies et page d'état : des sections de site prêtes à installer.",
};

/** One live demo per group, then the group's items. */
const SHOWCASE: Record<string, string> = {
  heros: "hero-prompt",
  parcours: "timeline-pinned",
  integrations: "integrations-wheel",
  tarifs: "pricing-estimator",
  echanges: "faq-chat",
  confiance: "cookie-consent",
};

export default function SectionsPage() {
  const data = sectionDemoData();
  return (
    <SectionShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Blocs et écrans</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Sections marketing</h1>
        <p className="mt-2 text-muted-foreground">
          {SECTION_ITEMS.length} sections de site qui travaillent vraiment : une invite qui répond, une vidéo qui gère le son, des estimateurs aux calculs visibles, une
          FAQ qui converse, un contact et des cookies conformes, une page d&apos;état qui vérifie pour de vrai.
        </p>
      </header>

      {SECTION_GROUPS.map((g) => {
        const items = SECTION_ITEMS.filter((i) => i.group === g.id);
        if (!items.length) return null;
        const demo = SHOWCASE[g.id];
        return (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${g.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {g.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            {demo ? (
              <div className="mt-3 rounded-2xl bg-[var(--panel)] p-2 sm:p-3">
                <SectionDemo slug={demo} data={data} size="card" />
              </div>
            ) : null}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={sectionHref(i.slug)}
                    className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                      {i.title}
                      <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                        →
                      </span>
                    </span>
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.lead}</span>
                    <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </SectionShell>
  );
}
