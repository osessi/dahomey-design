import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { BeninShowcase } from "@/components/maps/benin-showcase";
import { MapStage } from "@/components/maps/map-stage";
import { MapsCatalogue } from "@/components/maps/maps-catalogue";
import { MapsShell } from "@/components/maps/maps-shell";
import { MAP_COMPONENTS } from "@/lib/maps/meta";
import { readMapIndex } from "@/lib/maps/server";

export const metadata: Metadata = {
  title: "Cartes",
  description:
    "Cartes du monde, des continents et de chaque pays avec ses subdivisions, tirées de Natural Earth (domaine public). Le Bénin et ses 12 départements, l'Afrique de l'Ouest. Choroplèthe, marqueurs, globe, flux, sélection de régions.",
};

/** The live demos at the head of the page. */
const LIVE = [
  { slug: "choropleth", title: "Choroplèthe", sub: "Les départements du Bénin selon un indice d'exemple, fictif.", height: 640 },
  { slug: "map-markers", title: "Marqueurs", sub: "Capitales et grandes villes d'Afrique de l'Ouest, regroupées quand elles se touchent.", height: 300 },
  { slug: "globe", title: "Globe", sub: "Le monde qui tourne, le Bénin en évidence ; faites-le glisser.", height: 420 },
] as const;

export default function CartesPage() {
  const index = readMapIndex();
  const total = (index?.total ?? 0) + MAP_COMPONENTS.length;
  return (
    <MapsShell>
      <header className="max-w-[780px]">
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Cartes</p>
        <h1 className="mt-2 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Cartes</h1>
        <p className="mt-2 text-muted-foreground">
          {index ? (
            <>
              {index.total} cartes : le monde, {index.continents} continents, {index.countries} pays avec leurs subdivisions et l&apos;Afrique de l&apos;Ouest. Et{" "}
              {MAP_COMPONENTS.length} composants pour les faire parler : choroplèthe, marqueurs, bulles, flux, globe, sélection de régions. Copie une carte en SVG ou en React,
              ou installe-la avec la ligne de commande.
            </>
          ) : (
            "Les cartes ne sont pas encore générées (pnpm maps)."
          )}
        </p>
        <p className="mt-2 text-xs text-muted-foreground" data-testid="maps-total">
          {total} éléments · Données{" "}
          <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer" className="underline decoration-border underline-offset-2 hover:decoration-foreground">
            Natural Earth
          </a>{" "}
          {index?.source.replace("Natural Earth ", "") ?? ""}, domaine public.
        </p>
      </header>

      <section id="benin" aria-labelledby="benin-title" className="mt-8 scroll-mt-24">
        <BeninShowcase />
      </section>

      <section id="demos" aria-labelledby="demos-title" className="mt-14 scroll-mt-24">
        <h2 id="demos-title" className="text-lg font-semibold tracking-[-0.02em]">
          En action
        </h2>
        <p className="text-[13px] text-muted-foreground">Trois composants en direct. Survolez, zoomez avec Ctrl ou ⌘ et la molette, parcourez au clavier.</p>
        <div className="mt-3 grid gap-3 xl:grid-cols-2">
          {LIVE.map((d) => (
            <figure key={d.slug} className={d.slug === "choropleth" ? "xl:row-span-2" : undefined}>
              <MapStage slug={d.slug} minHeight={d.height} />
              <figcaption className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 px-1 text-[13px]">
                <Link href={`/cartes/${d.slug}`} className="font-medium hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                  {d.title}
                </Link>
                <span className="text-muted-foreground">{d.sub}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mt-14">{index ? <MapsCatalogue maps={index.maps} /> : null}</div>

      <section id="composants" aria-labelledby="composants-title" className="mt-14 scroll-mt-24" data-testid="maps-section-components">
        <h2 id="composants-title" className="flex items-baseline gap-2 text-lg font-semibold tracking-[-0.02em]">
          Composants
          <span className="font-mono text-[12px] font-normal text-muted-foreground">{MAP_COMPONENTS.length}</span>
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {MAP_COMPONENTS.map((i) => (
            <li key={i.slug}>
              <Link
                href={`/cartes/${i.slug}`}
                className="group grid h-full gap-1 rounded-xl bg-surface-1 p-4 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="flex items-center justify-between gap-2 text-[14px] font-semibold">
                  {i.title}
                  <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
                    →
                  </span>
                </span>
                <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{i.summary}</span>
                <code className="mt-1 font-mono text-[11px] text-muted-foreground">@dahomey/{i.slug}</code>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </MapsShell>
  );
}
