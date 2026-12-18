# Neumorphism UI import

Source: https://neumorphism-ui.andongmin.com (https://raw.githubusercontent.com/andongmin94/neumorphism-ui/ac542bdc6cd2b71a06018786fa63a313b784f91b/registry/catalog.json). Licence: MIT, Copyright (c) 2026 andongmin94.

| | count |
| --- | --- |
| items in the source registry | 80 |
| imported | 60 |
| flagged for review | 1 |
| excluded | 11 |

## Categories

- Boutons et bascules: 5
- Champs et contrôles: 14
- Navigation et menus: 10
- Fenêtres et superpositions: 8
- Affichage et retours: 11
- Graphiques: 5
- Pages modèles: 7

## Notes

- Read at commit ac542bdc6cd2b71a06018786fa63a313b784f91b of https://github.com/andongmin94/neumorphism-ui (registry/catalog.json and the files it lists).
- Previews: the usage example of each docs page (docs/components/docs/component-usage-examples.ts); blocks render their own …Example.
- The --neu-* variables are set from Dahomey's tokens in styles/neumorphism.css (neutral shadows, flat fills). The 5 colour presets are not imported.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- neumorphism-table: gradient

## Excluded

- replaced by Dahomey's tokens: the style base is drawn from Dahomey's tokens (styles/neumorphism.css) (1): neumorphism-ui
- colour preset of the source: Dahomey's ten themes apply instead (5): style-air, style-lavender, style-sage, style-clay, style-graphite
- needs a package the site does not have: @daypicker/react (Dahomey's calendars use react-day-picker) (1): calendar
- needs a package the site does not have: @daypicker/react (1): date-picker
- needs a package the site does not have: written for @tanstack/react-table 9; the site has version 8 (1): data-table
- needs a package the site does not have: @tanstack/react-table 9 and @daypicker/react (1): template-data-manager
- application shell: a whole page layout with a viewport hook; Dahomey ships its app shells (1): sidebar

