# Docs shell and catalogue pages

Every docs and catalogue page renders inside one shell, so the visitor never loses the site navigation.

```
┌ main sidebar ┐ ┌ collection panel ┐ ┌──────── content (centred) ────────┐
│ DocsShell    │ │ CollectionPanel  │ │ CatalogLayout children            │
│ (always)     │ │ (per catalogue)  │ │                                   │
└──────────────┘ └──────────────────┘ └───────────────────────────────────┘
```

- `DocsChrome` (`docs-chrome.tsx`) loads the server data and renders `DocsShell`: the main sidebar (guides, components, collections, the Ifa card, the theme dock), the top bar, search and Ifa. The sidebar marks the current page itself from the pathname.
- `CatalogLayout` (`catalog-layout.tsx`) is the work area of a catalogue page: a `panel` slot, then the content in a `<main>`, centred (max 1440 px). At 1280 px and up the gap between panel and content equals the gap between content and window edge (20 px); `catalog-shell.spec.ts` checks the balance at 1440 and 1920.
   Never offset content with fixed margins (`lg:ml-…`, `lg:pl-…`): docks are `sticky` inside the content, detail panels add padding only while open.
- `CollectionPanel` is the catalogue's own navigation: filters, categories, sections.

## Adding a catalogue page (logos, flags, diagrams, 3D…)

1. Give the route the shell, with a `layout.tsx` next to its `page.tsx`:

   ```tsx
   import { DocsChrome } from "@/components/site/docs-chrome";

   export default function Layout({ children }: LayoutProps<"/logos">) {
     return <DocsChrome>{children}</DocsChrome>;
   }
   ```

2. Render the page in a `CatalogLayout`, with its navigation in a `CollectionPanel`:

   ```tsx
   <CatalogLayout
     panel={
       <CollectionPanel title="Catégories" summary={currentLabel} footer={<Link href="/docs/components/logo">Le composant</Link>}>
         <ul aria-label="Catégories">{/* buttons with aria-pressed, or links */}</ul>
       </CollectionPanel>
     }
   >
     <header>{/* h1, intro, search */}</header>
     {/* grid, dock (sticky bottom-3, not fixed), detail panel */}
   </CatalogLayout>
   ```

   Do not render a `<main>`, a logo or a theme toggle: the layout and the shell provide them.

3. Add the sidebar entry in `sidebar.tsx` (append only) and its icon in `COLLECTION_ICONS` (`lib/site/nav.ts`). Every sidebar entry has its own icon; `nav.test.ts` fails on a shared one.
4. Add the breadcrumb in `CATALOGUE_CRUMBS` (`lib/site/nav.ts`).
5. Add the page to `CATALOGUES` in `e2e/catalog-shell.spec.ts`.

## Behaviour

| Width | Main sidebar | Collection panel |
| --- | --- | --- |
| ≥ 1280 px | fixed column, foldable | sticky 216 px column, foldable into a bar |
| 1024–1279 px | fixed column | bar at the top of the content, opens a side sheet |
| < 1024 px | drawer (menu button) | bar, opens a bottom sheet (side sheet from 640 px) |

- The panel's children render once: in the column when wide, in the sheet when narrow. Test ids inside stay unique.
- In the sheet, any pick (a button or link) closes it. Focus goes back to the bar, except for a link to a section of the page, which keeps its scroll.
- Style: `--panel` tint, no borders, 11 px uppercase title, 32 px rows (`h-8 rounded-md`, `aria-pressed:bg-surface-2` for the current choice).
- The panel is an `aside` named by its `title` (`data-testid="collection-panel"`); the bar is `data-testid="collection-bar"`; the sheet is a dialog named by the same title.
