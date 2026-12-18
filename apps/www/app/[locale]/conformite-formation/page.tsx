import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ComplianceLmsShell } from "@/components/compliance-lms/shell";
import { ComplianceLmsDemo } from "@/components/compliance-lms/demos";
import { COMPLIANCE_LMS_ITEMS, COMPLIANCE_LMS_SECTIONS, complianceLmsHref } from "@/lib/compliance-lms/items";

export const metadata: Metadata = {
  title: "Conformité et formation",
  description:
    "Liste des contrôles ISO/IEC 27001, déclaration d'applicabilité, centre de confiance, lecteur SCORM isolé, lecteur de leçons et quiz : des composants React pour la conformité et la formation.",
};

/** The section demos, in the order the page shows them. */
const SHOWCASE: Record<string, { slugs: string[]; hint: string }> = {
  conformite: { slugs: ["control-list", "soa-table", "trust-center"], hint: "Déplie un contrôle et change l'état d'une mesure ; exclus un contrôle de la déclaration sans le justifier : la ligne le dit." },
  formation: { slugs: ["scorm-player", "quiz", "lesson-player"], hint: "Le module SCORM tourne dans un cadre isolé ; ouvre les échanges (icône terminal) pour voir ce qu'il écrit. Le quiz ne connaît la bonne réponse qu'une fois ta réponse validée." },
};

export default function ComplianceLmsPage() {
  return (
    <ComplianceLmsShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Conformité et formation</h1>
        <p className="mt-2 text-muted-foreground">
          {COMPLIANCE_LMS_ITEMS.length} composants pour tenir un référentiel de sécurité et former les équipes : les contrôles et leurs mesures, la déclaration
          d&apos;applicabilité, un centre de confiance public, un lecteur SCORM isolé, un lecteur de leçons et un quiz.
        </p>
      </header>

      {COMPLIANCE_LMS_SECTIONS.map((s) => {
        const items = COMPLIANCE_LMS_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24 first-of-type:mt-8">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <p className="mt-1 max-w-[760px] text-[13px] text-muted-foreground">{show.hint}</p>
            <div className="mt-3 grid gap-3">
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid={`cl-demo-${slug}`}>
                  <ComplianceLmsDemo slug={slug} />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={complianceLmsHref(i.slug)}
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
    </ComplianceLmsShell>
  );
}
