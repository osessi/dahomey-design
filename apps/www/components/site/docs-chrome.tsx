import type { ReactNode } from "react";
import { getItems } from "@/lib/registry";
import { getDocLinks } from "@/lib/source";
import { usageNav } from "@/lib/usage/server";
import pkg from "@/package.json";
import { chromeData } from "@/components/chrome/data";
import { DocsShell } from "./docs-shell";
import "@/app/[locale]/docs/docs.css";

const version = pkg.version.split(".").slice(0, 2).join(".");

/** The docs shell with its server data: shared by the /docs layout and every catalogue page. */
export function DocsChrome({ children }: { children: ReactNode }) {
  const items = getItems();
  const nav = usageNav();
  return (
    <DocsShell docs={getDocLinks()} items={items} version={version} nav={nav} chrome={chromeData(nav)}>
      {children}
    </DocsShell>
  );
}
