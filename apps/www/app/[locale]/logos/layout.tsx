import type { Metadata } from "next";
import { DocsChrome } from "@/components/site/docs-chrome";

export const metadata: Metadata = {
  title: { template: "%s · Dahomey Design", default: "Logos · Dahomey Design" },
};

/** The logo collection lives in the docs shell: the main sidebar stays. */
export default function LogosLayout({ children }: LayoutProps<"/[locale]/logos">) {
  return <DocsChrome>{children}</DocsChrome>;
}
