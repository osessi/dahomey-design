import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { LumiereDemo } from "@/components/lumieres/lumiere-demos";
import { LumieresShell } from "@/components/lumieres/lumieres-shell";
import { LUMIERE_ITEMS, LUMIERE_SECTIONS, lumiereCopy, lumiereHref } from "@/lib/lumieres/items";

export async function generateMetadata({ params }: PageProps<"/[locale]/lumieres">): Promise<Metadata> {
  const { locale } = await params;
  return locale === "fr"
    ? { title: "Lumières", description: "Rails de lumière en WebGL (éventail, spirale, cosmos, horizon, rayons, faisceaux, ondes), gabarits prêts à installer et studio de réglage avec export PNG, JSON et vidéo ; dégradés maillés, 57 préréglages et générateur de dégradés." }
    : { title: "Light", description: "WebGL light rails (fan, spiral, cosmos, horizon, rays, beams, waves), ready-to-install templates and a tuning studio with PNG, JSON and video export; mesh gradients, 57 presets and a gradient generator." };
}

/** The section demos, in the order the page shows them. */
const SHOWCASE: Record<string, { slugs: string[]; hint: { fr: string; en: string } }> = {
  rails: {
    slugs: ["light-rails", "light-rails-hero"],
    hint: {
      fr: "Change de préréglage : la figure, les couleurs et le mouvement suivent. Tout s'arrête hors de l'écran ; sous mouvement réduit, une image fixe.",
      en: "Switch presets: the figure, colours and motion follow. Everything stops off screen; with reduced motion, a still frame.",
    },
  },
  degrades: {
    slugs: ["mesh-gradient", "gradient-hero"],
    hint: {
      fr: "Des masses de couleur larges et lentes, mêlées en OKLab, avec un grain fin. Le générateur règle tout et copie le CSS, la classe Tailwind ou le JSX.",
      en: "Wide, slow masses of colour blended in OKLab with fine grain. The generator tunes everything and copies the CSS, the Tailwind class or the JSX.",
    },
  },
};

export default async function LumieresPage({ params }: PageProps<"/[locale]/lumieres">) {
  const { locale } = await params;
  const fr = locale === "fr";
  return (
    <LumieresShell locale={locale}>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{fr ? "Fonds et lumière" : "Backgrounds and light"}</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">{fr ? "Lumières" : "Light"}</h1>
        <p className="mt-2 text-muted-foreground">
          {fr
            ? `${LUMIERE_ITEMS.length} pièces de lumière : des rails tracés par un shader WebGL, des dégradés maillés et une bibliothèque de dégradés calmes, des gabarits prêts à installer avec un vrai texte lisible par-dessus, et deux studios pour tout régler puis exporter.`
            : `${LUMIERE_ITEMS.length} light pieces: rails drawn by a WebGL shader, mesh gradients and a library of calm gradients, ready-to-install templates with real readable copy on top, and two studios to tune everything, then export.`}{" "}
          <Link href="/outils/lumiere" className="font-medium text-foreground underline underline-offset-4">
            {fr ? "Studio de lumière" : "Light studio"}
          </Link>
          {" · "}
          <Link href="/outils/degrades" className="font-medium text-foreground underline underline-offset-4">
            {fr ? "Générateur de dégradés" : "Gradient generator"}
          </Link>
        </p>
      </header>

      {LUMIERE_SECTIONS.map((s) => {
        const items = LUMIERE_ITEMS.filter((i) => i.section === s.id);
        if (items.length === 0) return null;
        const show = SHOWCASE[s.id];
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24 first-of-type:mt-8">
            <h2 id={`${s.id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
              {fr ? s.label : s.en}
              <span className="font-mono text-[12px] font-normal text-muted-foreground">{items.length}</span>
            </h2>
            {show && <p className="mt-1 text-[13px] text-muted-foreground">{show.hint[fr ? "fr" : "en"]}</p>}
            <div className="mt-3 grid gap-3">
              {show?.slugs.map((slug) => (
                <div key={slug} className="min-w-0 rounded-2xl bg-[var(--panel)] p-2 sm:p-3" data-testid={`lumiere-demo-${slug}`}>
                  <LumiereDemo slug={slug} locale={locale} />
                </div>
              ))}
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((i) => {
                const copy = lumiereCopy(i, locale);
                return (
                  <li key={i.slug}>
                    <Link
                      href={lumiereHref(i.slug)}
                      className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                        {copy.title}
                        <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                          →
                        </span>
                      </span>
                      <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{copy.lead}</span>
                      <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </LumieresShell>
  );
}
