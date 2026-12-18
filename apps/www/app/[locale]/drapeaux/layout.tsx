import type { Metadata } from "next";
import { DocsChrome } from "@/components/site/docs-chrome";

export const metadata: Metadata = {
  title: { template: "%s · Dahomey Design", default: "Drapeaux · Dahomey Design" },
};

/** The flag collection lives in the docs shell: the main sidebar stays. */
export default function DrapeauxLayout({ children }: LayoutProps<"/[locale]/drapeaux">) {
  return <DocsChrome>{children}</DocsChrome>;
}
