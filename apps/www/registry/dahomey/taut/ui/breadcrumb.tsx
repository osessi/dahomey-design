"use client";

/**
 * breadcrumb, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import * as React from "react";
import { Ripple } from "../lib/ripple";
import { cn } from "@/lib/utils";

export const breadcrumbListVariants = cva(
  "group/breadcrumb-list wrap-break-word flex flex-wrap items-center gap-1 text-muted-foreground text-sm",
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        contained:
          "w-fit rounded-full bg-[color-mix(in_oklab,var(--color-background),var(--color-foreground)_6%)] p-1",
        default: "",
      },
    },
  },
);

export type BreadcrumbListProps = React.ComponentProps<"ol"> &
  VariantProps<typeof breadcrumbListVariants>;

export function Breadcrumb({
  ...props
}: React.ComponentProps<"nav">): React.ReactElement {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />;
}

export function BreadcrumbList({
  className,
  variant = "default",
  ...props
}: BreadcrumbListProps): React.ReactElement {
  return (
    <ol
      className={cn(breadcrumbListVariants({ variant }), className)}
      data-slot="breadcrumb-list"
      data-variant={variant}
      {...props}
    />
  );
}

export function BreadcrumbItem({
  className,
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return (
    <li
      className={cn("inline-flex items-center gap-1", className)}
      data-slot="breadcrumb-item"
      {...props}
    />
  );
}

export function BreadcrumbLink({
  className,
  render,
  children,
  ...props
}: useRender.ComponentProps<"a">): React.ReactElement {
  const hasRenderElementChildren =
    React.isValidElement<{ children?: React.ReactNode }>(render) &&
    render.props.children !== undefined;
  const resolvedRender = hasRenderElementChildren
    ? React.cloneElement(render, { children: undefined })
    : render;
  const resolvedChildren =
    children ?? (hasRenderElementChildren ? render.props.children : undefined);

  const defaultProps = {
    children: (
      <>
        <Ripple />
        <span className="relative z-10 inline-flex items-center gap-1.5">
          {resolvedChildren}
        </span>
      </>
    ),
    className: cn(
      "relative inline-flex h-7 cursor-pointer select-none items-center gap-1.5 overflow-hidden rounded-full px-2.5 text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
      "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      className,
    ),
    "data-slot": "breadcrumb-link",
  };

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(defaultProps, props),
    render: resolvedRender,
  });
}

export function BreadcrumbPage({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-current="page"
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full bg-secondary px-3 font-medium text-secondary-foreground",
        "in-data-[variant=contained]:bg-primary in-data-[variant=contained]:text-primary-foreground",
        "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      data-slot="breadcrumb-page"
      {...props}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return (
    <li
      aria-hidden="true"
      className={cn(
        "inline-flex items-center text-muted-foreground/50 [&>svg]:size-3.5",
        className,
      )}
      data-slot="breadcrumb-separator"
      role="presentation"
      {...props}
    >
      {children ?? <ChevronRightIcon />}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 items-center justify-center rounded-full text-muted-foreground",
        className,
      )}
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More</span>
    </span>
  );
}
