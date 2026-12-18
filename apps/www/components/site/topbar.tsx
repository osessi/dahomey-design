"use client";

import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { usePathname } from "@/i18n/navigation";
import { useLabel } from "@/i18n/labels";
import type { ItemMeta } from "@/lib/registry/types";
import { crumbsFor, type DocLink } from "@/lib/site/nav";
import { usePageCrumbs } from "@/lib/site/page-crumbs";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { useShell } from "./shell-context";

/**
 * The docs shell's own controls, at the start of the site bar: the drawer button below 1024 px,
 * and the button that unfolds the sidebar once it is folded away.
 */
export function ShellLeading() {
  const t = useTranslations("topbar");
  const { drawerOpen, setDrawerOpen, collapsed, setCollapsed, menuButtonRef } =
    useShell();
  return (
    <>
      {/* The wrappers carry the visibility: .dd-ctl sets its own display. */}
      <span className="contents lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={t("openMenu")}
          aria-controls="docs-sidebar"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="dd-ctl w-10 shrink-0 justify-center max-sm:w-9"
        >
          <Icon name="panel" className="size-4 shrink-0 rtl:-scale-x-100" />
        </button>
      </span>
      {collapsed && (
        <span className="hidden lg:contents">
          <button
            type="button"
            title={t("expand")}
            aria-label={t("expandSidebar")}
            onClick={() => setCollapsed(false)}
            className="dd-ctl w-10 shrink-0 justify-center"
          >
            <Icon name="panel" className="size-4 shrink-0 rtl:-scale-x-100" />
          </button>
        </span>
      )}
    </>
  );
}

/** Where the page sits in the docs and the catalogue, under the bar. */
export function Breadcrumb({
  docs,
  items,
}: {
  docs: DocLink[];
  items: ItemMeta[];
}) {
  const t = useTranslations("topbar");
  const label = useLabel();
  const pathname = usePathname() ?? "/docs";
  // An item page may name its own crumbs (its title); otherwise they come from the path.
  const own = usePageCrumbs(pathname);
  const crumbs = (own ?? crumbsFor(pathname, docs, items)).map((crumb) => label(crumb));
  return (
    <nav
      aria-label={t("breadcrumb")}
      className="min-w-0 px-3 pt-4 pb-1 lg:px-4"
    >
      <ol className="flex items-center gap-2 font-mono text-[11.5px] tracking-[0.06em] text-[var(--faint)] uppercase">
        <li
          aria-hidden="true"
          className="size-1.5 shrink-0 rotate-45 bg-primary"
        />
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1;
          return (
            <Fragment key={`${i}-${crumb}`}>
              {i > 0 && (
                <li aria-hidden className="max-sm:hidden">
                  /
                </li>
              )}
              <li
                aria-current={last ? "page" : undefined}
                className={cn(
                  "truncate",
                  last ? "font-medium text-foreground" : "max-sm:hidden",
                )}
              >
                {crumb}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
