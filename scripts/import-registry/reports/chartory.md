# Chartory import

Source: https://usechartory.com (https://usechartory.com/r/registry.json). Licence: MIT, Copyright (c) 2026 BEY AGENCY LTD.

| | count |
| --- | --- |
| items in the source registry | 198 |
| imported | 53 |
| flagged for review | 0 |
| excluded | 48 |

## Categories

- Comparer: 4
- Parts d'un tout: 5
- Distributions: 8
- Évolution dans le temps: 5
- Espace et lieux: 8
- Relations: 7
- Flux entre étapes: 6
- Planning et statuts: 10

## Notes

- Read at commit d164438c38f92abbf5139f6712e7b6871f739833 of https://github.com/chartory/charts (registry.json and the files it lists; every item is free).
- Chartory's theme item (chartory.css) is not installed: the --chartory-* tokens the engine draws with are defined from Dahomey's in each chart's css (and styles/chartory.css on the site); the motion classes are kept.
- The engine (core, chart-view, chart-motion) and the plots are registry:lib items installed with the charts, not listed.

## Flagged for review

None.


## Excluded

- Chartory's own theme (palette and four modes): its chart tokens are defined from Dahomey's in each item's css (1): theme
- duplicate of Dahomey's Bar chart and the bar charts of Evil Charts, Kind UI, vip/ui (1): bars
- duplicate of vip/ui's grouped bars (1): grouped-bars
- duplicate of vip/ui's stacked bars (1): stacked-bars
- duplicate of vip/ui's positive and negative bars (1): diverging-bars
- duplicate of Kind UI's histogram (1): histogram
- duplicate of vip/ui's horizontal bars and Dahomey's Bar list (1): horizontal-bars
- duplicate of BJORK UI's bullet charts (mini/bjork) (1): bullet
- duplicate of Dahomey's Line chart (1): line
- duplicate of Dahomey's Area chart (1): area
- duplicate of vip/ui's multiple lines (1): multi-line
- duplicate of Evil Charts' area charts (1): overlapping-areas
- duplicate of vip/ui's streamgraph (1): streamgraph
- duplicate of vip/ui's forecast area (1): forecast-band
- duplicate of Dahomey's Donut chart (1): donut
- duplicate of Evil Charts' semi radial (1): semi-donut
- duplicate of vip/ui's rose (1): polar-area
- duplicate of Dahomey's Progress ring (1): progress-ring
- duplicate of Dahomey's Gauge (1): gauge
- duplicate of vip/ui's sunburst (1): sunburst
- duplicate of Dahomey's Radar chart (1): radar
- duplicate of vip/ui's heatmap matrix (2): heatmap, correlation-triangle
- duplicate of Dahomey's Calendar heatmap (1): calendar-heatmap
- duplicate of BJORK UI's cohort retention (mini/bjork) (1): cohort
- duplicate of vip/ui's and beUI's treemaps (1): treemap
- duplicate of Dahomey's Sankey diagram (1): sankey
- duplicate of vip/ui's and beUI's funnels (1): funnel
- duplicate of vip/ui's beeswarm (1): dot-strip
- duplicate of Kind UI's and vip/ui's scatter charts (1): scatter
- duplicate of vip/ui's and beUI's candlesticks (1): candlestick
- duplicate of vip/ui's force network (1): network
- duplicate of vip/ui's tree (1): tree
- duplicate of Kind UI's waterfall chart (1): waterfall
- duplicate of Kind UI's box plot (1): box-plot
- duplicate of BJORK UI's slope chart (mini/bjork) (1): slope
- duplicate of beUI's bump chart (1): bump
- duplicate of Kind UI's combo chart and Evil Charts' composed charts (1): bar-and-line-combo
- duplicate of vip/ui's mosaic (1): marimekko
- duplicate of vip/ui's error bars (1): dot-plot-with-intervals
- duplicate of BJORK UI's depth chart (mini/bjork) (1): order-book-depth
- duplicate of vip/ui's ridgeline (1): ridgeline
- duplicate of BJORK UI's dumbbell chart (mini/bjork) (1): dumbbell
- duplicate of beUI's uptime history (1): uptime-bars
- duplicate of beUI's volume profile (1): volume-profile
- duplicate of devl's flame profile (1): flame-graph
- duplicate of BJORK UI's drawdown chart (mini/bjork) (1): underwater-drawdown
- its sample is crypto mining revenue and hashrate (Dahomey keeps crypto out) (1): radial-lollipop

## Notes per item

- chartory-core: unresolved import @/lib/chartory/charts/signal

