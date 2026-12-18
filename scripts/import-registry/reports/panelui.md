# PanelUI import

Source: https://panelui.dev (https://raw.githubusercontent.com/panel-ui/PanelUI/afd773fd38079f49205268814ae44c11318b779b/apps/docs/public/r/web/registry.json). Licence: MIT, Copyright (c) 2026 Khalid Abdi.

| | count |
| --- | --- |
| items in the source registry | 90 |
| imported | 10 |
| flagged for review | 3 |
| excluded | 72 |

## Categories

- Contrôles: 4
- Montants et devises: 1
- Agents IA: 2
- Éditeur: 2
- Pastilles: 1

## Notes

- Read at commit afd773fd38079f49205268814ae44c11318b779b of https://github.com/panel-ui/PanelUI: apps/docs/public/r/web (the web registry) and apps/docs/components/web-demos (previews).
- New dependency: tailwind-variants (MIT), used by every PanelUI web component.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- panelui-exchange: canvas colours
- panelui-thinking-orbs: canvas colours
- panelui-workbench: gradient

## Excluded

- duplicate: primitive Dahomey already ships (29): alert, alert-dialog, avatar, badge, breadcrumb, button-group, card, checkbox, chip, combobox, command, dialog, field, input, label, menu, navigation-menu, not-found, pagination, plot, radio-group, select, spinner, table, table-of-contents, tabs, textarea, toast, tooltip
- needs a dependency the site does not ship: @tanstack/charts (Dahomey ships its chart families) (20): area-chart, bar-chart, bubble-chart, bump-chart, candlestick-chart, funnel-chart, heatmap-chart, hex-chart, line-chart, live-line-chart, mirror-area-chart, pie-chart, polar-area-chart, pyramid-chart, radar-chart, ring-chart, sankey-chart, scatter-chart, treemap-chart, waterfall-chart
- duplicate: aicanvas/dot-grid (1): canvas
- duplicate: assistantui citations (1): citations
- duplicate: devl/money-input (1): currency-input
- duplicate: smoothui/contribution-graph (1): day-grid
- duplicate: knowns/emoji-picker (1): emoji-picker
- duplicate: Dahomey feedback widgets (1): feedback
- duplicate: assistantui/flow-graph (1): flow
- duplicate: Dahomey cards (1): frame
- duplicate: Dahomey KPI tiles (1): kpi
- duplicate: devl/kanban-board (1): lane-board
- duplicate: Dahomey chat messages (1): message
- duplicate: hairline/model-picker (1): model-picker
- duplicate: Dahomey side rails (1): nav-rail
- duplicate: andromeda/planet (1): planet
- duplicate: Dahomey AI composer (1): prompt
- forbidden effect: frosted progressive-blur bar (1): scroll-header
- duplicate: Dahomey share menus (1): share
- duplicate: hairline/voice-bar (1): soundwave
- duplicate: Dahomey stat tiles (1): stat
- duplicate: Dahomey steppers (1): steps
- forbidden effect: cards over a blurred screen (the blur is the effect) (1): tap-menu
- forbidden effect: specular tilt card (1): tilt-card
- duplicate: beui/context-meter (1): usage

