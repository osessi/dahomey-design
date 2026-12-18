# Andromeda Legacy import

Source: https://aicanvas.me/design-systems/andromeda (https://github.com/aicanvas-me/aicanvas/tree/5304e37f4e7a8ce4dacd59c4a8f04873fde676d8/design-systems/andromeda). Licence: MIT, Copyright (c) 2026 AI Canvas.

| | count |
| --- | --- |
| items in the source registry | 43 |
| imported | 43 |
| flagged for review | 28 |
| excluded | 0 |

## Categories

- Boutons et actions: 2
- Champs et sélecteurs: 9
- Cartes, badges et statuts: 11
- Navigation et menus: 3
- Fenêtres et alertes: 3
- Données et graphiques: 7
- Médias et visuels: 4
- Modèles d'écran: 4

## Notes

- Read from the repository at commit 5304e37f4e7a8ce4dacd59c4a8f04873fde676d8: design-systems/andromeda/ (tokens, components, components/lib, examples except exchange-terminal) and app/_lib/andromeda/andromeda-demos.tsx. Nothing of Andromeda Pro (another folder, premium) is read.
- Colours: the tokens read Dahomey's theme variables (accent → --primary, fault red → --destructive, surfaces and text → Dahomey's); caution orange → --primary, as warnings do across Dahomey. Gradients are flat, shadows transparent, the font is Dahomey's mono.
- Icons: AI Canvas's Line icons → lucide-react. The Andromeda logo mark → a lucide glyph.
- Demos: AI Canvas's single demo module is split into one demo per component (demos/<slug>.tsx), installed with it.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- andromeda-alert: glass
- andromeda-button: glow, glass
- andromeda-card: glow, glass
- andromeda-checkbox: glow
- andromeda-drawer: glow, glass, gradient
- andromeda-empty-state: glow, glass
- andromeda-icon-button: glow, glass
- andromeda-input: glow
- andromeda-panel-header: glow, glass
- andromeda-panel-menu: glow, glass
- andromeda-planet: gradient, canvas colours
- andromeda-radar-chart: glass
- andromeda-radio: glow
- andromeda-slider: gradient
- andromeda-stat-tile: glass
- andromeda-table: gradient
- andromeda-textarea: glow
- andromeda-toggle: glow
- andromeda-tooltip: glow, glass
- andromeda-trend-chart: gradient
- andromeda-metric-chart: gradient
- andromeda-media-card: glass, glow, gradient
- andromeda-data-table: gradient, glow, glass
- andromeda-music-player: glow, glass, gradient
- andromeda-mission-control: glow, glass, gradient, canvas colours
- andromeda-resource-planning: glow, glass, gradient
- andromeda-service-order: glow, glass, gradient
- andromeda-signal-room: glow, glass, gradient

## Excluded

None.

