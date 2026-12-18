import { Link } from "@/i18n/navigation";
import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import { SIGN_COMPONENTS, SIGN_FAMILIES, SIGN_FAMILY_LABELS, SIGN_ITEMS } from "@/lib/sign/meta";
import "./sign.css";

const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/** The signature pages in the docs shell: the four families and their components in the collection panel. */
export function SignShell({ current, children }: { current?: string; children: React.ReactNode }) {
  const item = SIGN_ITEMS.find((i) => i.slug === current);
  return (
    <CatalogLayout
      className="sign-page"
      panel={
        <CollectionPanel
          title="Signature"
          summary={item?.title ?? "Vue d'ensemble"}
          footer={
            <Link href="/signature/sign-core" aria-current={current === "sign-core" ? "page" : undefined} className={ROW}>
              <span className="truncate">Socle partagé</span>
            </Link>
          }
        >
          <nav aria-label="Composants de signature" className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href="/signature" aria-current={!current ? "page" : undefined} className={ROW}>
                  <span className="flex-1">Vue d&apos;ensemble</span>
                  <span className="font-mono text-[11px]">{SIGN_COMPONENTS.length}</span>
                </Link>
              </li>
            </ul>
            {SIGN_FAMILIES.map((f) => {
              const items = SIGN_COMPONENTS.filter((i) => i.family === f);
              return (
                <div key={f} className="grid gap-px">
                  <h3 className="flex items-center justify-between px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                    <Link href={`/signature#${f}`} className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                      {SIGN_FAMILY_LABELS[f]}
                    </Link>
                    <span className="font-mono font-normal">{items.length}</span>
                  </h3>
                  <ul className="grid gap-px" data-testid={`sign-family-${f}`}>
                    {items.map((i) => (
                      <li key={i.slug}>
                        <Link href={`/signature/${i.slug}`} aria-current={current === i.slug ? "page" : undefined} className={ROW}>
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
