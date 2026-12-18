"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { useLabel } from "@/i18n/labels";
import { Link, usePathname } from "@/i18n/navigation";
import { useSetPageCrumbs } from "@/lib/site/page-crumbs";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";
import { cn } from "@/lib/utils";
import { CatalogLayout, CollectionPanel } from "./catalog-layout";


const ROW =
  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors duration-200 hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-foreground motion-reduce:transition-none";

/**
 * The frame of one item of a large catalogue (an isometric figure, a sound, a Fa sign…),
 * in the docs shell like the other item pages: the collection panel lists the item's group,
 * then the item itself (`children`: its large preview, actions and install command), the
 * neighbours of its group (`related`, each with its picture) and the previous and next items.
 */
export function ItemFrame({
  catalogue,
  around,
  thumb,
  className,
  children,
}: {
  /** The catalogue page, its French name and its item count. */
  catalogue: { href: string; label: string };
  /** The item and its neighbours (lib/item-pages/families). */
  around: ItemPageNeighbours;
  /** The small picture of a related item. */
  thumb?: (href: string) => ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const { entry, siblings, groupSize, related, prev, next, total } = around;
  const { group, title } = entry;
  const t = useTranslations("collection");
  const label = useLabel();
  const pathname = usePathname() ?? "";
  const current = siblings.find((s) => s.href === pathname)?.href ?? pathname;
  useSetPageCrumbs(pathname, [catalogue.label, group, title]);

  return (
    <CatalogLayout
      className={cn("dh-item", className)}
      panel={
        <CollectionPanel title={catalogue.label} summary={title}>
          <nav aria-label={label(catalogue.label)} className="grid gap-3">
            <ul className="grid gap-px">
              <li>
                <Link href={catalogue.href} className={ROW} data-testid="item-frame-overview">
                  <span className="flex-1">{label("Vue d'ensemble")}</span>
                  <span className="font-mono text-[11px]">{total}</span>
                </Link>
              </li>
            </ul>
            <div className="grid gap-px">
              <h3 className="flex items-center justify-between gap-2 px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-(--faint) uppercase">
                <span className="truncate">{label(group)}</span>
                <span className="font-mono font-normal">{groupSize}</span>
              </h3>
              <ul className="grid gap-px" data-testid="item-frame-siblings">
                {siblings.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} aria-current={s.href === current ? "page" : undefined} className={ROW}>
                      <span className="truncate">{s.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </CollectionPanel>
      }
    >
      <p className="mb-3 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase" data-testid="item-frame-crumbs">
        <Link href={catalogue.href} className="hover:text-foreground">
          {label(catalogue.label)}
        </Link>{" "}
        · {label(group)}
      </p>

      {children}

      {related.length > 0 && (
        <section aria-labelledby="item-related" className="mt-12">
          <h2 id="item-related" className="mb-3 text-lg font-semibold tracking-[-0.02em]">
            {t("related")}
          </h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5" data-testid="item-related">
            {related.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group grid h-full grid-cols-[minmax(0,1fr)] content-start gap-1 rounded-xl bg-surface-1 p-1.5 outline-none transition-colors duration-200 hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  {thumb && <span className="grid aspect-[5/4] place-items-center overflow-hidden rounded-lg">{thumb(r.href)}</span>}
                  <span className="truncate px-1.5 pt-0.5 pb-1 text-[13px] font-medium">{r.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label={t("others")} className="mt-10 flex justify-between gap-3 text-sm" data-testid="item-frame-pager">
        <Link href={prev.href} rel="prev" className="min-w-0 truncate rounded-lg bg-surface-1 px-3 py-2 text-muted-foreground hover:text-foreground">
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            ←
          </span>{" "}
          {prev.title}
        </Link>
        <Link href={next.href} rel="next" className="min-w-0 truncate rounded-lg bg-surface-1 px-3 py-2 text-end text-muted-foreground hover:text-foreground">
          {next.title}{" "}
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            →
          </span>
        </Link>
      </nav>
    </CatalogLayout>
  );
}
