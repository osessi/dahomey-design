import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { AppDemo } from "@/components/app/app-demos";
import { CoqueShell } from "@/components/app/coque-shell";
import { APP_ITEMS, APP_SECTIONS, appHref } from "@/lib/app/items";

export const metadata: Metadata = {
  title: "Coque et réglages",
  description:
    "Coque d'application repliable, rail de navigation, réglages, clés d'API, webhooks, membres, journal d'audit, centre de notifications, mise en route et code à usage unique : des composants React pour le cadre de ton logiciel.",
};

/** The section demos: the pieces the live app does not already show at full size. */
const SHOWCASE: Record<string, { slugs: string[]; grid?: boolean }> = {
  coque: { slugs: ["unsaved-changes-bar", "feature-gate"], grid: true },
  reglages: { slugs: ["api-keys", "webhooks"] },
  notifications: { slugs: ["notification-center"] },
  accueil: { slugs: ["onboarding-steps", "otp-input"], grid: true },
};

export default function CoquePage() {
  return (
    <CoqueShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Applications</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Coque et réglages</h1>
        <p className="mt-2 text-muted-foreground">
          {APP_ITEMS.length} composants pour le cadre d&apos;un logiciel : la coque et sa navigation, les pages de réglages, les clés et les webhooks, l&apos;équipe, le journal, les
          notifications et la mise en route.
        </p>
      </header>

      <section id="demo" aria-labelledby="demo-title" className="mt-8 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="demo-title" className="text-lg font-semibold tracking-[-0.02em]">
              L&apos;application
            </h2>
            <p className="text-[13px] text-muted-foreground">Replie le menu (⌘B), ouvre la cloche, change d&apos;espace, va dans Équipe et Réglages.</p>
          </div>
          <Link href={appHref("app-shell")} className="shrink-0 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            La coque
          </Link>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4" data-testid="coque-demo">
          <AppDemo slug="app-shell" />
        </div>
      </section>

      {APP_SECTIONS.map((s) => {
        const items = APP_ITEMS.filter((i) => i.section === s.id);
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-14 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {s.label}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            <div className={show.grid ? "mt-3 grid gap-3 xl:grid-cols-2" : "mt-3 grid gap-3"}>
              {show.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-3 sm:p-4">
                  <AppDemo slug={slug} size="card" />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => (
                <li key={i.slug}>
                  <Link
                    href={appHref(i.slug)}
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
    </CoqueShell>
  );
}
