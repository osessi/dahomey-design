"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { DocLink, NavGroup } from "@/lib/site/nav";
import { SearchDialog } from "@/components/site/search-dialog";
import { ContactDialog } from "./contact-dialog";

const SiteSearch = createContext<{ openSearch: () => void }>({ openSearch: () => {} });

/** Opens the site's ⌘K search from any control (the bar's field, the sidebar's button…). */
export function useSiteSearch() {
  return useContext(SiteSearch);
}

/**
 * What every page shares, mounted once by the root layout: the ⌘K search over the guides and the
 * registry, and the contact dialog (any link to #contact opens it).
 */
export function SiteProviders({ docs, groups, children }: { docs: DocLink[]; groups: NavGroup[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // ⌘K / Ctrl+K opens the search from anywhere, and closes it again.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({ openSearch: () => setOpen(true) }), []);
  return (
    <SiteSearch.Provider value={value}>
      {children}
      <SearchDialog open={open} onOpenChange={setOpen} docs={docs} groups={groups} />
      <ContactDialog />
    </SiteSearch.Provider>
  );
}
