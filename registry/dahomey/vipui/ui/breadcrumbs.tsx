"use client";

/**
 * Breadcrumbs, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronRight as CaretRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  Breadcrumb as AriaBreadcrumb,
  Breadcrumbs as AriaBreadcrumbs,
  type BreadcrumbProps,
  type BreadcrumbsProps,
  composeRenderProps,
  Link,
  type LinkProps,
} from "react-aria-components";
import { cn } from "./utils";

export function Breadcrumbs<T extends object>({
  className,
  ...props
}: BreadcrumbsProps<T>) {
  return (
    <AriaBreadcrumbs
      {...props}
      data-slot="breadcrumbs"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-2 text-sm",
        className,
      )}
    />
  );
}

function BreadcrumbSeparator() {
  return (
    <CaretRightIcon
      size={14}
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      className="h-5 shrink-0 text-muted-foreground rtl:rotate-180"
    />
  );
}

export function BreadcrumbItem({
  className,
  children,
  ...props
}: Omit<BreadcrumbProps, "children"> & { children: ReactNode }) {
  return (
    <AriaBreadcrumb
      {...props}
      data-slot="breadcrumb"
      className={composeRenderProps(className, (className) =>
        cn(
          "flex min-w-0 items-center gap-2 transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:-translate-x-1 rtl:motion-safe:starting:translate-x-1",
          className,
        ),
      )}
    >
      {({ isCurrent }) => (
        <>
          {children}
          {!isCurrent && <BreadcrumbSeparator />}
        </>
      )}
    </AriaBreadcrumb>
  );
}

export function Breadcrumb({
  id,
  style,
  children,
  className,
  ...linkProps
}: BreadcrumbProps &
  Omit<LinkProps, "children" | "className"> & { children: ReactNode }) {
  return (
    <AriaBreadcrumb
      id={id}
      style={style}
      data-slot="breadcrumb"
      className={composeRenderProps(className, (className) =>
        cn(
          "flex min-w-0 items-start gap-2 transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:-translate-x-1 rtl:motion-safe:starting:translate-x-1",
          className,
        ),
      )}
    >
      {({ isCurrent }) => (
        <>
          {isCurrent ? (
            <span
              aria-current="page"
              data-slot="breadcrumb-current"
              className="min-w-0 font-medium text-foreground wrap-anywhere"
            >
              {children}
            </span>
          ) : (
            <Link
              {...linkProps}
              data-slot="breadcrumb-link"
              className="min-w-0 cursor-pointer rounded-sm text-muted-foreground underline-offset-4 wrap-anywhere decoration-transparent transition-[color,background-color,box-shadow,text-decoration-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] underline hover:text-foreground hover:decoration-current focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:ring-3 focus-visible:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent disabled:cursor-default disabled:text-muted-foreground disabled:no-underline"
            >
              {children}
            </Link>
          )}
          {!isCurrent && <BreadcrumbSeparator />}
        </>
      )}
    </AriaBreadcrumb>
  );
}
