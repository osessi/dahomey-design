# neobrutal-ui import

Source: https://neobrutal-ui.andongmin.com (https://neobrutal-ui.andongmin.com/r/registry.json). Licence: MIT, Copyright (c) 2023 Samuel Breznjak.

| | count |
| --- | --- |
| items in the source registry | 81 |
| imported | 51 |
| flagged for review | 1 |
| excluded | 25 |

## Categories

- Boutons et badges: 2
- Champs et contrôles: 9
- Navigation et menus: 9
- Fenêtres et superpositions: 7
- Affichage et retours: 10
- Graphiques: 8
- Pages modèles: 6

## Notes

- Read at commit 7c8689ed32381039c40e0e40080180089f1cccff of https://github.com/andongmin94/neobrutal-ui; the item list is the public registry index (https://neobrutal-ui.andongmin.com/r/registry.json).
- Previews: the docs examples of the repository (docs/src/examples/ui), the template pages for the templates.
- Colours drawn from Dahomey's tokens: main → primary, ink (borders, offset shadows) → foreground, panels → surface-1. The source's 20 colour themes are not imported.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- neobrutal-progress: gradient

## Excluded

- replaced by Dahomey's tokens: the style base (colours, borders, shadows) is drawn from Dahomey's tokens in every file instead (1): neobrutal-ui
- needs a package the site does not have: @daypicker/react (Dahomey's calendars use react-day-picker) (1): calendar
- needs a package the site does not have: react-hook-form and @hookform/resolvers (1): form
- application shell: a whole page layout with a viewport hook, not a part to preview; Dahomey ships its app shells (1): sidebar
- needs a package the site does not have: sonner and next-themes (1): sonner
- needs a package the site does not have: written for @tanstack/react-table 9 (useTable, tableFeatures); the site has version 8 (1): data-table
- colour theme of the source: Dahomey's ten themes apply instead (19): theme-mono, theme-mono-warm, theme-red, theme-orange, theme-amber, theme-yellow, theme-lime, theme-green, theme-emerald, theme-teal, theme-cyan, theme-sky, theme-blue, theme-indigo, theme-violet, theme-purple, theme-fuchsia, theme-pink, theme-rose

