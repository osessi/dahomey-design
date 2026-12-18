import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { MAP_KIND_COUNTS } from "@/lib/maps/count";
import { MAP_COMPONENTS, MAP_ITEMS } from "@/lib/maps/meta";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";
const HEAD = "flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase";

/** The collections of the catalogue, with their real counts. */
export const MAP_SECTIONS = [
  { id: "benin", label: "Bénin", count: 1 },
  { id: "monde", label: "Monde", count: MAP_KIND_COUNTS.world },
  { id: "continents", label: "Continents", count: MAP_KIND_COUNTS.continent },
  { id: "pays", label: "Pays", count: MAP_KIND_COUNTS.country },
  { id: "afrique-de-l-ouest", label: "Afrique de l'Ouest", count: MAP_KIND_COUNTS.region },
] as const;

/** The map pages in the docs shell: the collections and the components in the collection panel. */
export function MapsShell({ current, children }: { current?: string; children: React.ReactNode }) {
  const item = MAP_ITEMS.find((i) => i.slug === current);
  const base = current ? "/cartes" : "";
  return (
    <CatalogLayout
      className="maps-page"
      panel={
        <CollectionPanel
          title="Cartes"
          summary={item?.title ?? "Collections"}
          footer={
            <Link href="/cartes/map-core" aria-current={current === "map-core" ? "page" : undefined} className={ROW}>
              <span className="truncate">Socle partagé</span>
            </Link>
          }
        >
          <nav aria-label="Cartes et composants" className="grid gap-3">
            <div className="grid gap-px">
              <h3 className={HEAD}>Collections</h3>
              <ul className="grid gap-px" data-testid="maps-sections">
                {MAP_SECTIONS.map((s) => (
                  <li key={s.id}>
                    <Link href={`${base}#${s.id}`} className={ROW}>
                      <span className="flex-1 truncate">{s.label}</span>
                      <span className="font-mono text-[11px]">{s.count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-px">
              <h3 className={HEAD}>
                <Link href={`${base}#composants`} className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                  Composants
                </Link>
                <span className="font-mono font-normal">{MAP_COMPONENTS.length}</span>
              </h3>
              <ul className="grid gap-px" data-testid="maps-components">
                {MAP_COMPONENTS.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/cartes/${i.slug}`} aria-current={current === i.slug ? "page" : undefined} className={ROW}>
                      <span className="truncate">{i.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </CollectionPanel>
      }
    >
      {children}
    </CatalogLayout>
  );
}
