import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { IA_ITEMS, IA_SECTIONS, iaHref } from "@/lib/ia/items";
import { cn } from "@/lib/utils";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/** The AI and voice pages inside the docs shell: the components by section in the collection panel. */
export function IaShell({ current, children }: { current?: string; children: React.ReactNode }) {
  const item = IA_ITEMS.find((i) => i.slug === current);
  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Assistant IA" summary={item?.title ?? "Vue d'ensemble"}>
          <nav aria-label="Composants IA et voix" className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href="/ia" aria-current={!current ? "page" : undefined} className={ROW}>
                  <span className="flex-1">Vue d&apos;ensemble</span>
                  <span className="font-mono text-[11px]">{IA_ITEMS.length}</span>
                </Link>
              </li>
            </ul>
            {IA_SECTIONS.map((s) => {
              const items = IA_ITEMS.filter((i) => i.section === s.id);
              return (
                <div key={s.id} className="grid gap-px">
                  <h3 className="flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                    {s.label}
                    <span className="font-mono font-normal">{items.length}</span>
                  </h3>
                  <ul className="grid gap-px" data-testid={`ia-section-${s.id}`}>
                    {items.map((i) => (
                      <li key={i.slug}>
                        <Link href={iaHref(i.slug)} aria-current={current === i.slug ? "page" : undefined} className={cn(ROW)}>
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
