"use client";

/**
 * pagination, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react";
import * as React from "react";
import {
  morphClasses,
  morphRadius,
  tautSize,
} from "../lib/morph";
import { Ripple } from "../lib/ripple";
import { cn } from "@/lib/utils";
import { type ButtonProps, buttonVariants } from "./button";

export function Pagination({
  className,
  ...props
}: React.ComponentProps<"nav">): React.ReactElement {
  return (
    <nav
      aria-label="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      data-slot="pagination"
      {...props}
    />
  );
}

export function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">): React.ReactElement {
  return (
    <ul
      className={cn("flex flex-row items-center gap-1.5", className)}
      data-slot="pagination-content"
      {...props}
    />
  );
}

export function PaginationItem({
  ...props
}: React.ComponentProps<"li">): React.ReactElement {
  return <li data-slot="pagination-item" {...props} />;
}

export type PaginationLinkProps = {
  isActive?: boolean;
  morph?: boolean;
  size?: ButtonProps["size"];
} & useRender.ComponentProps<"a">;

export function PaginationLink({
  className,
  isActive = false,
  morph = true,
  size = "icon-sm",
  render,
  children,
  ...props
}: PaginationLinkProps): React.ReactElement {
  const isDisabled =
    props["aria-disabled"] === true || props["aria-disabled"] === "true";
  const hasRenderElementChildren =
    React.isValidElement<{ children?: React.ReactNode }>(render) &&
    render.props.children !== undefined;
  const resolvedRender = hasRenderElementChildren
    ? React.cloneElement(render, { children: undefined })
    : render;
  const resolvedChildren =
    children ?? (hasRenderElementChildren ? render.props.children : undefined);

  const defaultProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    children: (
      <>
        <Ripple disabled={isDisabled} />
        <span className="relative z-10 inline-flex items-center justify-center [gap:inherit]">
          {resolvedChildren}
        </span>
      </>
    ),
    className: cn(
      buttonVariants({ variant: isActive ? "default" : "ghost" }),
      tautSize({ size }),
      morphClasses({
        press: morph,
        radius: morphRadius("round", isActive, morph),
      }),
      "tabular-nums [transition:border-radius_250ms_var(--taut-spring),background-color_200ms_ease,color_200ms_ease,box-shadow_150ms_cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
      "aria-disabled:pointer-events-none aria-disabled:opacity-38",
      className,
    ),
    "data-active": isActive ? "" : undefined,
    "data-disabled": isDisabled ? "" : undefined,
    "data-slot": "pagination-link",
  };

  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(defaultProps, props),
    render: resolvedRender,
  });
}

export function PaginationPrevious({
  className,
  morph = false,
  ...props
}: PaginationLinkProps): React.ReactElement {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      className={cn(
        "gap-1 ps-2.5 pe-3.5 max-sm:w-9 max-sm:px-0 sm:me-1",
        className,
      )}
      morph={morph}
      size="sm"
      {...props}
    >
      <ChevronLeftIcon />
      <span className="max-sm:hidden">Previous</span>
    </PaginationLink>
  );
}

export function PaginationNext({
  className,
  morph = false,
  ...props
}: PaginationLinkProps): React.ReactElement {
  return (
    <PaginationLink
      aria-label="Go to next page"
      className={cn(
        "gap-1 ps-3.5 pe-2.5 max-sm:w-9 max-sm:px-0 sm:ms-1",
        className,
      )}
      morph={morph}
      size="sm"
      {...props}
    >
      <span className="max-sm:hidden">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  );
}

export function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-9 w-8 items-center justify-center text-muted-foreground",
        className,
      )}
      data-slot="pagination-ellipsis"
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}
