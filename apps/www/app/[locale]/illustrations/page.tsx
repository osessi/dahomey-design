import type { Metadata } from "next";
import { IlluCatalogue } from "@/components/illustrations/illu-catalogue";
import { ILLU_COUNT } from "@/lib/illustrations/count";
import { readIlluIndex } from "@/lib/illustrations/server";
import { ILLU_LIBRARIES } from "@/lib/illustrations/types";

export const metadata: Metadata = {
  title: "Illustrations libres · Dahomey Design",
  description: `${ILLU_COUNT} illustrations d'Open Peeps, Open Doodles, Humaaans et IRA Design, telles que leurs illustrateurs les ont dessinées : SVG, React, PNG ou ligne de commande.`,
};

export default function IllustrationsPage() {
  const index = readIlluIndex();
  if (!index) return <p className="p-10 text-muted-foreground">Les illustrations ne sont pas encore générées (pnpm illustrations).</p>;
  // Library by library, in the catalogue's order (the most colourful first); entries keep their order within one.
  const entries = [...index.entries].sort((a, b) => ILLU_LIBRARIES.indexOf(a.lib) - ILLU_LIBRARIES.indexOf(b.lib));
  return <IlluCatalogue entries={entries} />;
}
