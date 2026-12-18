/**
 * Responsive Breadcrumb, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../primitives/breadcrumb";
import { Button } from "@/components/dahomey/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../primitives/dropdown-menu";

const middlePages = [
  { label: "Documentation", href: "#/docs" },
  { label: "Components", href: "#/docs/components" },
];

const BreadcrumbResponsiveDemo = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="#">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem className="md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button aria-label="Show path" size="icon-sm" variant="ghost" />}
          >
            <BreadcrumbEllipsis />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-40">
            {middlePages.map((page) => (
              <DropdownMenuItem key={page.href} render={<a href={page.href} />}>
                {page.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </BreadcrumbItem>
      <BreadcrumbSeparator className="md:hidden" />
      {middlePages.map((page) => (
        <Fragment key={page.href}>
          <BreadcrumbItem className="hidden md:inline-flex">
            <BreadcrumbLink href={page.href}>{page.label}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:inline-flex" />
        </Fragment>
      ))}
      <BreadcrumbItem>
        <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

export default BreadcrumbResponsiveDemo;
