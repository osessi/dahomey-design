import type { ReactNode } from "react";
import { usageNav } from "@/lib/usage/server";
import { cn } from "@/lib/utils";
import { Backdrop } from "./backdrop";
import { chromeData } from "./data";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/**
 * A page without the docs sidebar (home, Pro, privacy, 404): the backdrop, the floating bar over
 * the page, the content, then the footer. Pages in the docs shell get the same bar and footer
 * from `DocsShell`.
 */
export function SiteFrame({ children, className, before }: { children: ReactNode; className?: string; /** Rendered before the bar (a skip link). */ before?: ReactNode }) {
  const data = chromeData(usageNav());
  return (
    <div className={cn("dd-page flex min-h-full flex-1 flex-col overflow-x-clip", className)}>
      {before}
      <Backdrop />
      <SiteHeader data={data} />
      {children}
      <SiteFooter data={data} />
    </div>
  );
}
