import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { LUMIERE_ITEMS, LUMIERE_SECTIONS, lumiereCopy, lumiereHref } from "@/lib/lumieres/items";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/** The light pages inside the docs shell: the items by section in the collection panel. */
export function LumieresShell({ current, locale, children }: { current?: string; locale: string; children: React.ReactNode }) {
  const fr = locale === "fr";
  const item = LUMIERE_ITEMS.find((i) => i.slug === current);
  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Lumières" summary={item ? lumiereCopy(item, locale).title : "Vue d'ensemble"}>
          <nav aria-label={fr ? "Éléments de lumière" : "Light items"} className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href="/lumieres" aria-current={!current ? "page" : undefined} className={ROW}>
                  <span className="flex-1">{fr ? "Vue d'ensemble" : "Overview"}</span>
                  <span className="font-mono text-[11px]">{LUMIERE_ITEMS.length}</span>
                </Link>
              </li>
              <li>
                <Link href="/outils/lumiere" className={ROW}>
                  <span className="flex-1">{fr ? "Studio de lumière" : "Light studio"}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
            </ul>
            {LUMIERE_SECTIONS.map((s) => {
              const items = LUMIERE_ITEMS.filter((i) => i.section === s.id);
              if (items.length === 0) return null;
              return (
                <div key={s.id} className="grid gap-px">
                  <h3 className="flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                    {fr ? s.label : s.en}
                    <span className="font-mono font-normal">{items.length}</span>
                  </h3>
                  <ul className="grid gap-px" data-testid={`lumiere-section-${s.id}`}>
                    {items.map((i) => (
                      <li key={i.slug}>
                        <Link href={lumiereHref(i.slug)} aria-current={current === i.slug ? "page" : undefined} className={ROW}>
                          <span className="truncate">{lumiereCopy(i, locale).title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>
        </CollectionPanel>
      }
    >
      {children}
    </CatalogLayout>
  );
}
