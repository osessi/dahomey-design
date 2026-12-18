# vip/ui import

Source: https://vip-ui.dev (https://raw.githubusercontent.com/thevipinmishra/vip-ui/6c1ac0e763946d05ede280548b4b4cff39eb51d5/public/r/registry.json). Licence: MIT, Copyright (c) 2026 vip/ui contributors.

| | count |
| --- | --- |
| items in the source registry | 292 |
| imported | 84 |
| flagged for review | 7 |
| excluded | 125 |

## Categories

- Couleurs: 4
- Dates et heures: 2
- Formulaires: 8
- Listes et arbres: 4
- Actions et barres d'outils: 1
- Affichage: 3
- États et progression: 4
- Visites guidées: 2
- Interfaces IA: 4
- Effets animés: 6
- Tableaux de bord: 8
- Pages IA: 3
- Connexion et inscription: 3
- Premiers pas: 2
- Réglages: 6
- Pages marketing: 7
- Commerce et finance: 4
- Agenda et réservations: 4
- Espace de travail: 9

## Notes

- Source: the registry served from the repository at commit 6c1ac0e (public/r), identical to https://vip-ui.dev/r on the day of the import. Demos: the docs demos of the same commit (src/components/docs/<item>-demo.tsx).
- React Aria Components is kept as a dependency (Apache-2.0): 70 of the 122 components are built on it, and every block installs some of them. The Tailwind plugin tailwindcss-react-aria-components (Apache-2.0) is declared in each item's css, as vip/ui does, and added once to the site's stylesheet; on elements without data-rac it keeps Tailwind's native variants (compiled CSS compared before and after).
- Not added: @phosphor-icons/react (icons swapped for lucide-react, sources/vipui.icons.json, 217 icons reviewed by hand, check marks become Dahomey's rosette) and tailwind-variants (replaced by `ui/tv.ts`, a helper on class-variance-authority and tailwind-merge with the same tv()/cn() API). Items on @zag-js or embla-carousel are left out.
- Tokens: vip/ui's success → brand-3, warning → primary, highlight → a 6 % foreground tint, card and inset shadows removed (Dahomey separates surfaces by tint), floating panels keep a hairline ring; easing and animation tokens are written out in the classes, the keyframes travel in each item's css.
- Curation (sources/vipui.items.json): components that are Dahomey primitives or already imported elsewhere (button, card, select, dialog, data table, command palette, date pickers, animated number…) stay installable for the blocks that need them, but are not listed. Listed items carry a French title and description.
- Sample copy: fictional companies (Acme Store, Northwind, Fernway…) stay; card brand names become « Card »; the block picture served from vip-ui.dev is a Dahomey render.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- vip-code-block: gradient
- vip-highlighter: gradient
- vip-scroll-fade: gradient
- vip-text-shimmer: gradient
- vip-chat-01: gradient
- vip-landing-01: gradient
- vip-changelog-01: gradient

## Excluded

- a light travelling around the border: a glow, and Dahomey's silver edge already plays that role (1): border-beam
- blurs the content behind its edge with backdrop-filter: close to the glass effect the house style forbids (1): progressive-blur
- a spotlight that follows the pointer: a glow (1): spotlight-card
- project setup (base theme, typography stylesheet): Dahomey has its own (2): typography, base
- sign-in buttons with the GitHub and Google logos: trademarks (1): login-01
- a decorative orange gradient panel with a grid (1): login-02
- a grid of brand logos (Slack, GitHub, Figma, Notion, HubSpot…): trademarks (1): integrations-01
- a radial glow behind the heading (1): pricing-02
- a gradient balance card, its figures unreadable on it in the dark theme (1): finance-01
- a decorative blue gradient header (1): deployments-01
- a colour scale or theme: on the « Thèmes et palettes » page, not a component (31): theme-gray, theme-red, theme-orange, theme-green, theme-teal, theme-cyan, theme-blue, theme-indigo, theme-violet, theme-plum, theme-pink, theme-bronze, theme-gold, gray, slate, sage, mauve, sand, red, orange, yellow, green, teal, cyan, blue, indigo, violet, plum, pink, bronze, gold
- a font: on the « Typographie » page, not a component (11): font-geist, font-inter, font-ibm-plex-sans, font-figtree, font-manrope, font-source-serif, font-newsreader, font-lora, font-geist-mono, font-jetbrains-mono, font-ibm-plex-mono
- a chart: imported with the vip/ui charts (sources/vipcharts.mjs) (72): chart-area-default, chart-area-stacked, chart-area-expanded, chart-area-range, chart-area-interactive, chart-area-horizontal, chart-streamgraph, chart-bar-default, chart-bar-horizontal, chart-bar-multiple, chart-bar-stacked, chart-bar-negative, chart-bar-interactive, chart-bar-rank, chart-line-default, chart-line-multiple, chart-line-dots, chart-line-step, chart-line-interactive, chart-line-difference, chart-annotations, chart-pie-default, chart-pie-donut, chart-pie-rounded, chart-radar-default, chart-radar-multiple, chart-radar-dots, chart-radial-progress, chart-radial-rose, chart-radial-rings, chart-radial-gauge, chart-scatter-default, chart-scatter-bubble, chart-scatter-trend, chart-scatter-canvas, chart-histogram, chart-time-bins, chart-box-plot, chart-beeswarm, chart-violin, chart-ridgeline, chart-ecdf, chart-error-bars, chart-heatmap-calendar, chart-heatmap-matrix, chart-heatmap-binxy, chart-hexbin, chart-density, chart-voronoi, chart-geo, chart-contour, chart-treemap, chart-sunburst, chart-waffle, chart-mosaic, chart-facet, chart-sankey, chart-funnel, chart-tree, chart-force, chart-candlestick, chart-waterfall, chart-bollinger, chart-crosshair, chart-zoom, chart-brush, chart-selection-table, chart-tooltip, chart-color-legend, chart-scrubber, chart-linked, chart-export

