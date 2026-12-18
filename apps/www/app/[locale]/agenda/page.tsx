import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { CalDemo } from "@/components/calendar/cal-demos";
import { CalShell } from "@/components/calendar/cal-shell";
import { CAL_ITEMS, CAL_SECTIONS, calHref } from "@/lib/calendar/items";

export const metadata: Metadata = {
  title: "Agenda et réservation",
  description:
    "Agenda complet, vues mois, semaine et jour, grille horaire glisser-déposer, planning, sélecteurs de date et de période, prise de rendez-vous : des composants React prêts pour tes applications.",
};

/** The section demos: one live piece per section, then its components. */
const SHOWCASE: Record<string, string[]> = {
  vues: ["calendar-month"],
  selecteurs: ["date-range-picker", "date-picker"],
  reservation: ["booking"],
};

export default function AgendaPage() {
  return (
    <CalShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Agenda et réservation</h1>
        <p className="mt-2 text-muted-foreground">
          {CAL_ITEMS.length} composants pour planifier : l&apos;agenda complet, ses vues, les sélecteurs de date et la prise de rendez-vous. Glisser pour créer, déplacer,
          redimensionner ; clavier complet, fuseaux horaires, français et anglais.
        </p>
      </header>

      <section id="demo" aria-labelledby="demo-title" className="mt-8 scroll-mt-24">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 id="demo-title" className="text-lg font-semibold tracking-[-0.02em]">
              L&apos;application
            </h2>
            <p className="text-[13px] text-muted-foreground">Essaie : glisse sur une plage vide, déplace un événement, tire son bord bas, change de vue.</p>
          </div>
          <Link href={calHref("event-calendar")} className="shrink-0 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Le composant
          </Link>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid="agenda-demo">
          <CalDemo slug="event-calendar" />
        </div>
      </section>

      {CAL_SECTIONS.filter((s) => s.id !== "application").map((s) => {
        const items = CAL_ITEMS.filter((i) => i.section === s.id);
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <div className={s.id === "selecteurs" ? "mt-3 grid gap-3 md:grid-cols-2" : "mt-3 grid gap-3"}>
              {SHOWCASE[s.id].map((slug) => (
                <div key={slug} className="min-w-0">
                  <CalDemo slug={slug} size="card" />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={calHref(i.slug)}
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
    </CalShell>
  );
}
