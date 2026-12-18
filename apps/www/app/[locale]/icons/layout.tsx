import type { Metadata } from "next";
import { DocsChrome } from "@/components/site/docs-chrome";

export const metadata: Metadata = {
  title: { template: "%s · Dahomey Design", default: "Icônes · Dahomey Design" },
};

/** The icon library lives in the docs shell (sidebar, top bar, search). */
export default function IconsLayout({ children }: LayoutProps<"/[locale]/icons">) {
  return <DocsChrome>{children}</DocsChrome>;
}
