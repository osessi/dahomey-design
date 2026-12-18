# EvilCharts import

Source: https://evilcharts.com (https://evilcharts.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Gurbinder.

| | count |
| --- | --- |
| items in the source registry | 302 |
| imported | 283 |
| flagged for review | 21 |
| excluded | 19 |

## Categories

- Aires: 42
- Lignes: 58
- Barres: 42
- Composés: 25
- Radar: 10
- Secteurs: 15
- Radial: 7
- Sankey: 15
- Cartes de chaleur: 13
- Blocs: 27
- Composants de base: 29

## Notes

- Examples and blocks are the previews. The chart components and their parts (tooltip, legend, brush, dot, background), which have no demo of their own, preview with the example that shows them best (the default example of each chart, the tooltip example for the tooltip…).
- Series colours in the examples map onto the Dahomey tokens (--primary, --brand-2, --brand-3); grey, black, white and red series take --brand-2, named CSS colours take the three brand tokens in turn. The charts read them back from CSS at draw time, so they follow the theme and the mode.
- ECharts was added to the site's dependencies (Recharts was already there) so the previews render; the items declare both, so `shadcn add` installs them in a project.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- evil-recharts-tooltip: gradient, glass
- evil-recharts-legend: gradient, canvas colours
- evil-recharts-brush: gradient, glass
- evil-echarts-chart: gradient, canvas colours
- evil-echarts-tooltip: glass
- evil-echarts-legend: gradient
- evil-echarts-area-chart: gradient, canvas colours
- evil-echarts-bar-chart: canvas colours
- evil-echarts-composed-chart: canvas colours
- evil-recharts-area-chart: gradient
- evil-recharts-line-chart: gradient
- evil-recharts-bar-chart: gradient
- evil-recharts-composed-chart: gradient
- evil-recharts-pie-chart: gradient
- evil-recharts-radial-chart: gradient
- evil-recharts-radar-chart: gradient
- evil-recharts-sankey-chart: gradient
- evil-recharts-heatmap-chart: gradient, glass
- evil-isometric-bar-chart: gradient
- evil-progress-rings-echarts-pie-chart: gradient
- evil-pipeline-echarts-sankey-chart: gradient

## Excluded

- a loading state: a grey skeleton, no chart to see (18): ex-loading-state-echarts-area-chart, ex-loading-state-echarts-line-chart, ex-loading-state-echarts-bar-chart, ex-loading-state-echarts-composed-chart, ex-loading-state-echarts-radar-chart, ex-loading-state-echarts-pie-chart, ex-loading-state-echarts-radial-chart, ex-loading-state-echarts-sankey-chart, ex-loading-state-area-chart, ex-loading-state-line-chart, ex-loading-state-bar-chart, ex-loading-state-composed-chart, ex-loading-state-pie-chart, ex-loading-state-radial-chart, ex-loading-state-radar-chart, ex-loading-state-sankey-chart, ex-loading-state-heatmap-chart, ex-loading-state-echarts-heatmap-chart
- does not type-check: error TS2307: Cannot find module '@number-flow/react' or its corresponding type declarations. (1): hover-trace-bar-chart

