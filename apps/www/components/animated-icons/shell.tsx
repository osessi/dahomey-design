import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { ANIMATED_ICON_ITEMS, ANIMATED_ICON_SECTIONS, animatedIconHref } from "@/lib/animated-icons/items";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/** The animated icon pages inside the docs shell: the items by section in the collection panel. */
export function AnimatedIconsShell({ current, children }: { current?: string; children: React.ReactNode }) {
  const item = ANIMATED_ICON_ITEMS.find((i) => i.slug === current);
  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Icônes animées" summary={item?.title ?? "Vue d'ensemble"}>
          <nav aria-label="Icônes animées" className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href="/icones-animees" aria-current={!current ? "page" : undefined} className={ROW}>
                  <span className="flex-1">Vue d&apos;ensemble</span>
                  <span className="font-mono text-[11px]">{ANIMATED_ICON_ITEMS.length}</span>
                </Link>
              </li>
            </ul>
            {ANIMATED_ICON_SECTIONS.map((s) => {
              const items = ANIMATED_ICON_ITEMS.filter((i) => i.section === s.id);
              return (
                <div key={s.id} className="grid gap-px">
                  <h3 className="flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                    {s.label}
                    <span className="font-mono font-normal">{items.length}</span>
                  </h3>
                  <ul className="grid gap-px" data-testid={`animated-icon-section-${s.id}`}>
                    {items.map((i) => (
                      <li key={i.slug}>
                        <Link href={animatedIconHref(i.slug)} aria-current={current === i.slug ? "page" : undefined} className={ROW}>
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
