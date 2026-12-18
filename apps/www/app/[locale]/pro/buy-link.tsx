"use client";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/registry/dahomey/ui/button";
import { CTA_SILVER } from "./styles";

// A client component: buttonVariants lives in a client module, so server components cannot call it.
export function BuyLink({ href }: { href: string }) {
  return (
    <a href={href} rel="noopener noreferrer" className={cn(buttonVariants({ size: "lg" }), "mb-4 h-11 rounded-[10px]", CTA_SILVER)}>
      Acheter Dahomey Pro
    </a>
  );
}
