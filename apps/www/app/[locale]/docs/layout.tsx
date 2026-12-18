import type { Metadata } from "next";
import { DocsChrome } from "@/components/site/docs-chrome";

export const metadata: Metadata = {
  title: { template: "%s · Dahomey Design", default: "Documentation · Dahomey Design" },
};

export default function DocsLayout({ children }: LayoutProps<"/[locale]/docs">) {
  return <DocsChrome>{children}</DocsChrome>;
}
