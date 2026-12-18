# devl import

Source: https://devl.dev (https://github.com/sean-brydon/devl.dev/tree/4484fc08d1a461c08772b74612e1a2b5f725dcfd/src/registry/items). Licence: MIT, Copyright (c) 2026 Sean Brydon.

| | count |
| --- | --- |
| items in the source registry | 277 |
| imported | 213 |
| flagged for review | 76 |
| excluded | 64 |

## Categories

- Pilotage d'agents: 10
- Conversation: 9
- Collaboration: 8
- Espace de travail: 8
- Écriture: 3
- Outils de développement: 9
- Filtres et règles: 8
- Formulaires: 11
- Chiffres et indicateurs: 8
- Statuts: 4
- Confiance et contrôle: 7
- Commerce: 4
- Premiers pas: 2
- États vides et erreurs: 5
- Contrôles liquides: 8
- Animations de texte: 2
- Surfaces animées: 5
- Animations liquides: 4
- Célébrations: 4
- Illustrations d'états vides: 5
- Personnages: 4
- Objets illustrés: 5
- Illustrations de connexions: 4
- Illustrations de célébration: 4
- Blocs d'application: 10
- Blocs marketing: 15
- Blocs de connexion: 4
- Blocs d'états vides: 3
- Écrans d'application: 31
- Écrans de réglages: 6
- Écrans de connexion: 3

## Notes

- Read from the repository at commit 4484fc08d1a461c08772b74612e1a2b5f725dcfd: every item folder (meta.json, the component, demo.tsx).
- coss ui (AGPL-3.0, devl's NOTICE.md) is not used: the primitives are Dahomey's own, on Base UI, in registry/dahomey/devl/ui/.
- Each item installs with its demo (`<item>/demo.tsx`): the sample scene devl shows, which is also the site's preview.
- Gradient fills become flat tints, shadows go, radii 16/24 become 12; colours map onto Dahomey's tokens (illustrations keep the colours they are drawn with).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- devl-access-pass: gradient, glow
- devl-assistant-app: gradient
- devl-assistant-start: gradient
- devl-before-after-hero: glow
- devl-bell-quiet: gradient
- devl-browser-tabs: gradient
- devl-card-stack: gradient
- devl-carrier-bird: gradient
- devl-cart-drawer: gradient
- devl-changelog: gradient
- devl-chat-branches: gradient
- devl-city-time: gradient
- devl-cohort-grid: gradient
- devl-colour-field: gradient, glow, canvas colours
- devl-confetti-burst: canvas colours
- devl-connection-lost: gradient
- devl-conveyor: gradient
- devl-coupon-field: gradient
- devl-credit-gauge: gradient
- devl-dashboard-header: gradient
- devl-desk-bot: gradient
- devl-droplet-ring: gradient
- devl-empty-bag: gradient
- devl-envelope: gradient
- devl-feature-bento: gradient
- devl-funnel: gradient
- devl-gift-box: gradient
- devl-growth-chart: gradient
- devl-highlighter: gradient
- devl-inbox-zero: gradient
- devl-keyboard-cat: gradient
- devl-launch-pad: gradient
- devl-leaderboard: gradient
- devl-liquid-checkbox: gradient
- devl-mail: gradient
- devl-money: gradient
- devl-music-player: gradient
- devl-newsletter-cta: gradient
- devl-night-owl: gradient
- devl-plant-progress: gradient
- devl-pour-hero: gradient
- devl-press-ripple: gradient
- devl-profile-settings: gradient
- devl-profile: glow
- devl-project-pulse: gradient
- devl-quote-wall: gradient
- devl-reaction-picker: glow
- devl-read-receipts: gradient
- devl-recall: gradient
- devl-revenue-overview: gradient, canvas colours
- devl-review-feed: gradient
- devl-rewind: gradient
- devl-run-replay: gradient
- devl-sales-overview: gradient
- devl-saved-views: gradient
- devl-search-scan: gradient
- devl-server-rack: gradient
- devl-shield-lock: gradient
- devl-since-you-left: gradient
- devl-sparkline-table: gradient
- devl-split-card: gradient
- devl-split-sign-up: gradient
- devl-status-console: gradient
- devl-streamed-reply: gradient
- devl-swarm: gradient
- devl-swatch-card: gradient
- devl-sync-pair: gradient
- devl-tally-hero: gradient
- devl-theme-studio: gradient
- devl-time-wheel: gradient
- devl-tool-receipt: gradient, glow
- devl-typing-indicators: gradient
- devl-unplugged: gradient
- devl-upload-cloud: gradient
- devl-webhook-relay: gradient
- devl-wordmark-ticker: gradient

## Excluded

- bklit's chart library (credited to bklit), and it needs @visx packages the site does not carry (17): bklit-area-chart, bklit-bar-chart, bklit-candlestick-chart, bklit-choropleth-chart, bklit-composed-chart, bklit-funnel-chart, bklit-gauge-chart, bklit-heatmap-chart, bklit-line-chart, bklit-live-line-chart, bklit-pie-chart, bklit-radar-chart, bklit-ring-chart, bklit-sankey-chart, bklit-scatter-chart, bklit-sparkline, bklit-sunburst-chart
- duplicate of Dahomey's own Blur fade and Reveal title (motion) (1): blur-rise
- duplicate of Dahomey's own Calendar week, and needs @daypicker/react (1): calendar-week
- near-twin of the checkout screen (kept) (1): checkout-summary
- near-twin of Glint's Code Block, already imported (1): code-block
- near-twin of the connectors screen (kept) (1): connector-marketplace
- near-twin of the docs-site screen (kept) (1): docs-layout
- near-twin of Dahomey's own Donut chart (1): donut-legend
- duplicate of Dahomey's own Filter bar (1): filter-bar
- near-twin of Watermelon's Flip clock (mini/watermelon) (1): flip-clock
- near-twin of streamed-reply (kept): an answer with numbered source chips (1): footnoted-answer
- near-twin of the mail screen (kept) (1): inbox-preview
- duplicate of Dahomey's own Command palette (1): launcher
- glassmorphism over gradient blobs: the whole effect, outside the house style (1): lava-lamp
- near-twin of Hairline's Log stream, already imported (1): log-stream
- duplicate of Dahomey's own Magnetic (motion) (1): magnetic
- a gradient wallpaper behind a glass dock: the whole look, outside the house style (1): magnify-dock
- near-twin of Dahomey's own Marquee (motion) (1): marquee-text
- near-twin of Dahomey's own KPI tile with its Area chart (1): metric-card
- duplicate of Dahomey's own Odometer (motion) (1): odometer
- rated 3: the preview is a breadcrumb over empty placeholder bars (1): overflow-breadcrumb
- near-twin of Dahomey's own Autocomplete and Token input (1): people-picker
- needs @daypicker/react (its date field), which the site does not carry (1): phase-builder
- rated 3: the avatars sit over a page of empty placeholder bars (1): presence-bar
- near-twin of Dahomey's own AI composer (1): prompt-bar
- near-twin of Dahomey's own Gauge (1): radial-gauge
- duplicate of Dahomey's own Date range picker, and needs @daypicker/react (1): range-calendar
- coloured glowing light running round card edges; Dahomey's Silver hairline is the house's animated edge (1): rim-light
- duplicate of Dahomey's own Decode text (motion) (1): scramble-text
- near-twin of Dahomey's own Keyboard shortcuts sheet (1): shortcut-sheet
- near-twin of the sign-in-card block (kept) (1): sign-in
- duplicate of Dahomey's own Signature pad (1): signature-pad
- duplicate of Dahomey's own Skeleton (motion) (1): skeleton-sweep
- near-twin of like-burst (kept): the same post card and action row (1): social-pill
- near-twin of Hairline's Split button, already imported (1): split-button
- a yellow glow spotlight over text: a halo, the whole effect (1): spotlight-text
- near-twin of Dahomey's own Bar chart (stacked) (1): stacked-explorer
- near-twin of Hairline's Stats band, already imported (1): stats-band
- near-twin of Dahomey's own Thinking indicator (1): status-pill
- duplicate of Dahomey's own Calendar heatmap (1): streak-heatmap
- duplicate of Dahomey's own Token input (1): tag-input
- near-twin of Dahomey's own Chat thread (1): thread
- near-twin of Dahomey's own Toast (1): toast-deck
- a cursor torch halo over cards: a glow, the whole effect (1): torch-grid
- near-twin of Dahomey's own Typed eyebrow and Streaming text (1): typewriter
- near-twin of the status-page block (kept) (1): uptime-bars
- near-twin of Hairline's Voice note, already imported (and Watermelon's) (1): voice-note
- near-twin of Dahomey's own Calendar week and Agenda (1): week-agenda

