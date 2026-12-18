import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { IconGrid, KeywordPlayground, NavDemo } from "@/components/animated-icons/demos";
import { AnimatedIconsShell } from "@/components/animated-icons/shell";
import { CopyButton } from "@/components/site/copy-button";
import { ANIMATED_ICON_ITEMS, ANIMATED_ICON_SECTIONS, animatedIconHref, ICON_COUNT } from "@/lib/animated-icons/items";
import { installCommand } from "@/lib/site/install";

export const metadata: Metadata = {
  title: "Icônes animées",
  description:
    "Icônes animées pour React : une cloche qui sonne, un engrenage qui tourne, une enveloppe qui s'ouvre. Un geste joué une fois au survol ou au focus, jamais en boucle, immobile si l'on réduit les animations. Plus le choix d'icône par mots-clés.",
};

function SectionTitle({ id, label, count, text }: { id: string; label: string; count: number; text: string }) {
  return (
    <div className="mb-3">
      <h2 id={`${id}-title`} className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
        {label}
        <span className="font-mono text-[12px] font-normal text-muted-foreground">{count}</span>
      </h2>
      <p className="text-[13px] text-muted-foreground">{text}</p>
    </div>
  );
}

export default function AnimatedIconsPage() {
  const all = installCommand("pnpm", "animated-icon");
  const [socle, drawn, gestures] = ANIMATED_ICON_SECTIONS;
  const count = (id: string) => ANIMATED_ICON_ITEMS.filter((i) => i.section === id).length;
  return (
    <AnimatedIconsShell>
      <header className="max-w-[760px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Icônes</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Icônes animées</h1>
        <p className="mt-2 text-muted-foreground">
          {ICON_COUNT} icônes qui font chacune un seul geste, celui de leur objet : la cloche sonne, l&apos;engrenage tourne, l&apos;enveloppe s&apos;ouvre. Le geste se joue une fois
          au survol ou au focus, puis l&apos;icône se tait. Rien ne boucle, et rien ne bouge si l&apos;on réduit les animations.
        </p>
      </header>

      <section id="navigation" aria-labelledby="navigation-title" className="mt-8 scroll-mt-24">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="navigation-title" className="text-lg font-semibold tracking-[-0.02em]">
              Dans une navigation
            </h2>
            <p className="text-[13px] text-muted-foreground">La ligne entière joue son icône, à la souris comme au clavier.</p>
          </div>
          <Link
            href={animatedIconHref("animated-icon")}
            className="shrink-0 text-[13px] font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Le socle et le hook
          </Link>
        </div>
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4">
          <NavDemo />
        </div>
        <div className="mt-3 flex max-w-[640px] items-center gap-2 rounded-lg bg-surface-2 py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs">{all}</code>
          <CopyButton text={all} label="Copier la commande du socle" compact />
        </div>
      </section>

      <section id={drawn.id} aria-labelledby={`${drawn.id}-title`} className="mt-14 scroll-mt-24">
        <SectionTitle id={drawn.id} label={drawn.label} count={count(drawn.id)} text={drawn.text} />
        <IconGrid section="dessinees" />
      </section>

      <section id={gestures.id} aria-labelledby={`${gestures.id}-title`} className="mt-14 scroll-mt-24">
        <SectionTitle id={gestures.id} label={gestures.label} count={count(gestures.id)} text={gestures.text} />
        <IconGrid section="gestes" />
      </section>

      <section id={socle.id} aria-labelledby={`${socle.id}-title`} className="mt-14 scroll-mt-24">
        <SectionTitle id={socle.id} label={socle.label} count={count(socle.id)} text={socle.text} />
        <div className="rounded-2xl bg-[var(--panel)] p-3 sm:p-4">
          <h3 className="mb-3 text-[14px] font-semibold">Icône par mots-clés</h3>
          <KeywordPlayground />
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ANIMATED_ICON_ITEMS.filter((i) => i.section === "socle").map((i) => (
            <li key={i.slug}>
              <Link
                href={animatedIconHref(i.slug)}
                className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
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
    </AnimatedIconsShell>
  );
}
