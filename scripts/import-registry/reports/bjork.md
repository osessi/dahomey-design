# BJORK UI import

Source: https://ui.isaiahbjork.com (https://ui.isaiahbjork.com/registry.json). Licence: MIT, Copyright (c) 2026 Isaiah Bjork.

| | count |
| --- | --- |
| items in the source registry | 188 |
| imported | 87 |
| flagged for review | 54 |
| excluded | 101 |

## Categories

- Graphiques d'analyse: 12
- Agents IA: 9
- Cartes d'application: 18
- Tableaux: 6
- Animations de texte: 11
- Contrôles et réglages: 8
- Objets animés: 4
- Interface tête haute: 5
- Images et galeries: 5
- Sections marketing: 5
- Écrans d'application: 4

## Notes

- Read at commit c49285c9694bc25175183ee4dbeaedf5aba1644e of https://github.com/isaiahbjork/ui: each item's files (public/r/<name>.json, what the site's registry serves) and its demo page (app/<collection>/<slug>/page.tsx).
- The demo pages' gallery chrome (option panels, code tabs, capture frames, the gallery index) is replaced by previews/demo-shell.tsx, which renders the scene alone with its default state.
- BJORK's --bjork-* tokens are defined from Dahomey's (item cssVars, and styles/bjork.css for the site); canvas colours read them at run time (_core/palette.ts). Shadow tokens are none, radii stop at 12px, BJORK Grotesk becomes Geist.
- framer-motion → motion/react; next-themes → _core/dahomey-theme.ts (Dahomey's data-theme); web-haptics → _core/haptics.ts (navigator.vibrate).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- bjork-bonuses-incentives-card: gradient
- bjork-news-cards: gradient
- bjork-product-reveal-card: gradient
- bjork-gradient-selector: gradient
- bjork-hud-2: gradient
- bjork-hud-button: gradient
- bjork-hud-status: gradient
- bjork-project-index: gradient, glass, canvas colours
- bjork-radial-command-ring: gradient
- bjork-adaptive-precision-slider: gradient
- bjork-click-wheel: gradient
- bjork-velocity-ink: gradient, canvas colours
- bjork-spring-tuner: gradient, glow
- bjork-live-line: gradient, canvas colours
- bjork-handoff-beam: canvas colours
- bjork-lattice-orb: canvas colours
- bjork-mosaic-settle: gradient, canvas colours
- bjork-scatter-rewind: gradient, canvas colours
- bjork-scene-states: canvas colours
- bjork-glyph-morph: canvas colours
- bjork-slice-shift: gradient
- bjork-ink-bleed-text: gradient
- bjork-liquid-text: canvas colours
- bjork-marketing-hero-product: gradient
- bjork-marketing-feature-bento: gradient, glow
- bjork-marketing-pricing: glow
- bjork-marketing-testimonials-wall: gradient
- bjork-marketing-cta-footer: gradient
- bjork-chromatic-text: canvas colours
- bjork-state-timeline: gradient, canvas colours
- bjork-spark-table: gradient, canvas colours
- bjork-slope-chart: canvas colours
- bjork-dumbbell-chart: canvas colours
- bjork-scatter-brush: canvas colours
- bjork-drawdown-chart: canvas colours
- bjork-depth-chart: canvas colours
- bjork-calibration-plot: canvas colours
- bjork-cohort-retention: gradient, canvas colours
- bjork-bullet-chart: canvas colours
- bjork-stream-status: gradient
- bjork-response-feedback: gradient
- bjork-suggested-prompts: gradient
- bjork-artifact-panel: gradient
- bjork-retrieval-inspector: gradient
- bjork-response-compare: gradient
- bjork-cost-meter: gradient
- bjork-plan-usage-card: gradient
- bjork-payment-method-card: gradient
- bjork-now-playing-card: gradient
- bjork-deployment-card: gradient
- bjork-streak-card: gradient
- bjork-app-dashboard-shell: gradient
- bjork-app-settings: glow
- bjork-app-inbox: glow

## Excluded

- duplicate of Dahomey's Radial chart and Gauge (1): animated-radial-chart
- a dock pinned to the window's bottom edge: it leaves its preview card empty (1): message-dock
- needs ogl (a WebGL package the site does not carry) and draws a glowing ring (forbidden) (1): voice-powered-orb
- shows real stock indices (Dow Jones, S&P 500, Nasdaq…) and their national flags (1): financial-table
- needs gsap, which only three Avara items may use (owner decision) (1): draggable-rope
- duplicate of the upload drop zones of Hairline and devl (2): video-upload-card, audio-upload-card
- duplicate of Dahomey's Voice input (1): ai-voice-input
- needs @radix-ui/react-separator, which the site does not carry (1): dashboard-card-modal
- shows a real football club and its logo (betting ticket) (1): prediction-market-card
- shows Andy Warhol's Marilyn screenprints (a real person, a copyrighted artwork) (1): hover-image-gallery
- duplicate of beUI's glitch 404 page (1): glitchy-404
- duplicate of the area charts of Evil Charts and vip/ui (recharts, gradient fill and glow) (1): hud-graph
- duplicate of Dahomey's Data table (2): contacts-table, sortable-table
- needs react-resizable, which the site does not carry (Dahomey's Data table covers it) (1): resizable-table
- draws operating-system brand marks (Windows, Ubuntu) next to each server (1): server-management
- duplicate: a primitive Dahomey ships (Base UI) or an imported source already lists (32): primitive-accordion, primitive-alerts, primitive-avatar, primitive-badge, primitive-breadcrumb, primitive-button, primitive-button-group, primitive-calendar, primitive-card, primitive-checkbox, primitive-collapsible, primitive-combobox, primitive-data-table, primitive-date-picker, primitive-dialog, primitive-dropdown-menu, primitive-form, primitive-input, primitive-input-mask, primitive-input-otp, primitive-pagination, primitive-popover, primitive-radio-group, primitive-select, primitive-sheet, primitive-slider, primitive-sonner, primitive-switch, primitive-table, primitive-tabs, primitive-textarea, primitive-tooltip
- an aurora of blurred colour gradients (forbidden effect) (1): shader-aurora-veil
- no scene of its own: the site shows shaders through a generic page with options only (1): shader-kinetic-dots
- duplicate of 0nlyType's timer (1): timer
- a glow under each row (forbidden effect), over a list naming real products (1): glow-rules
- duplicate of Avara's split-flap display and Helpmarq's split-flap board (1): flap-ledger
- painted sky gradients and a glowing sun (forbidden effects) (1): solar-sky-panel
- duplicate of Hairline's task log and devl's tool receipts (1): agent-trace
- plays stock videos of other products' apps (no Dahomey stand-in) (1): aperture-dive
- duplicate of Avara's and vip/ui's invoices (1): invoice-table
- duplicate of devl's leaderboard (1): leaderboard-table
- duplicate of the changelogs of Calm UI, devl and Knowns (1): changelog-table
- duplicate of devl's and vip/ui's file trees (1): file-tree-table
- duplicate of Dahomey's Calendar week and Time grid (1): timetable
- duplicate of Dahomey's Keyboard shortcuts sheet (1): shortcuts-table
- duplicate of Knowns' transactions list (1): transactions-table
- duplicate of Avara's editable data grid and devl's mini sheet (1): spreadsheet-grid
- duplicate of Dahomey's Decode text (1): decode-text
- duplicate of beUI's and vip/ui's candlestick charts (1): candlestick-chart
- duplicate of vip/ui's Aire de prévision and beUI's price-target fan (1): forecast-fan
- duplicate of Kind UI's histogram and vip/ui's density (1): distribution-plot
- duplicate of vip/ui's violins (1): violin-plot
- duplicate of vip/ui's beeswarm (1): beeswarm
- duplicate of Kind UI's waterfall chart (1): waterfall-chart
- duplicate of beUI's and vip/ui's treemaps (1): treemap
- duplicate of vip/ui's streamgraph (1): streamgraph
- duplicate of vip/ui's heatmap matrix (1): correlation-matrix
- duplicate of Dahomey's Sankey diagram (and Evil Charts', Kind UI's) (1): sankey-flow
- duplicate of beUI's order book (1): order-book
- duplicate of vip/ui's stacked areas and Evil Charts' stacked area (1): stacked-area-chart
- duplicate of vip/ui's grouped bars and Evil Charts' bar charts (1): grouped-bar-chart
- duplicate of Dahomey's Donut chart (1): donut-chart
- duplicate of beUI's and vip/ui's funnels (1): funnel-chart
- duplicate of Dahomey's Calendar heatmap (1): calendar-heatmap
- duplicate of Dahomey's Streaming text (1): streaming-message
- duplicate of Dahomey's Thinking indicator and Hairline's plan (1): reasoning-disclosure
- duplicate of devl's chat branches (1): message-branch
- duplicate of Dahomey's AI composer and devl's slash menu (1): prompt-composer
- duplicate of Hairline's model picker and devl's model switcher (1): model-selector
- duplicate of Hairline's attachment chip (1): attachment-chips
- duplicate of beUI's context meter and devl's token budget (1): context-meter
- duplicate of Hairline's tool call (1): tool-call-card
- duplicate of Hairline's approval card and devl's go/no-go (1): approval-gate
- duplicate of Hairline's diff review (1): diff-review
- duplicate of Hairline's inline rewrite (1): inline-ai-edit
- duplicate of Hairline's citation (1): citation-chips
- duplicate of devl's assistant memory (recall) (1): memory-viewer
- duplicate of Dahomey's KPI tile (1): metric-card
- duplicate of devl's invite teammates (1): team-invite-card
- its covers are decorative glowing gradients (forbidden effect) (1): link-preview-card
- sign-in buttons with brand marks (Google, GitHub, Apple) (1): app-sign-in
- plays a stock video, with no Dahomey stand-in (2): video-scroll-hero, hud-frame

