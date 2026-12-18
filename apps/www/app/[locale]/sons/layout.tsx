import type { Metadata } from "next";
import { DocsChrome } from "@/components/site/docs-chrome";

export const metadata: Metadata = {
  title: { template: "%s · Dahomey Design", default: "Sons · Dahomey Design" },
};

/** The sound collection lives in the docs shell: the main sidebar stays, the page brings its collection panel. */
export default function Layout({ children }: LayoutProps<"/[locale]/sons">) {
  return <DocsChrome>{children}</DocsChrome>;
}
