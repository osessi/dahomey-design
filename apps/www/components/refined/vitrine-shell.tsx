import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { REFINED_ITEMS, REFINED_SECTIONS, refinedHref } from "@/lib/refined/items";
import { cn } from "@/lib/utils";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/** The showcase pages inside the docs shell: the items by section in the collection panel. */
export function VitrineShell({ current, children }: { current?: string; children: React.ReactNode }) {
  const item = REFINED_ITEMS.find((i) => i.slug === current);
  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Vitrine et navigation" summary={item?.title ?? "Vue d'ensemble"}>
          <nav aria-label="Éléments de vitrine" className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href="/vitrine" aria-current={!current ? "page" : undefined} className={ROW}>
                  <span className="flex-1">Vue d&apos;ensemble</span>
                  <span className="font-mono text-[11px]">{REFINED_ITEMS.length}</span>
                </Link>
              </li>
            </ul>
            {REFINED_SECTIONS.map((s) => {
              const items = REFINED_ITEMS.filter((i) => i.section === s.id);
              return (
                <div key={s.id} className="grid gap-px">
                  <h3 className="flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                    {s.label}
                    <span className="font-mono font-normal">{items.length}</span>
                  </h3>
                  <ul className="grid gap-px" data-testid={`refined-section-${s.id}`}>
                    {items.map((i) => (
                      <li key={i.slug}>
                        <Link href={refinedHref(i.slug)} aria-current={current === i.slug ? "page" : undefined} className={cn(ROW)}>
                          <span className="truncate">{i.title}</span>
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
