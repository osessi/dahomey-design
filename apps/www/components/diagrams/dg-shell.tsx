import { CatalogLayout, CollectionPanel } from "@/components/site/catalog-layout";
import "./diagrams.css";

/** The diagrams pages inside the docs shell: the families in the collection panel, then the page. */
export function DgShell({
  summary,
  side,
  children,
}: {
  /** The current family, shown in the panel's bar when it is folded or narrow. */
  summary?: string;
  side: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <CatalogLayout
      className="dg-page"
      panel={
        <CollectionPanel title="Familles" summary={summary}>
          {side}
        </CollectionPanel>
      }
    >
      {children}
    </CatalogLayout>
  );
}
