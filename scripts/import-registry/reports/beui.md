# beUI import

Source: https://beui.dev (https://beui.dev/r/registry.json). Licence: MIT, Copyright (c) 2026 Saurabh Chauhan.

| | count |
| --- | --- |
| items in the source registry | 236 |
| imported | 157 |
| flagged for review | 49 |
| excluded | 79 |

## Categories

- Boutons: 3
- Formulaires: 6
- Curseurs: 6
- Navigation: 2
- Menus et fenêtres: 5
- Affichage et listes: 6
- Images et galeries: 2
- Micro-interactions: 16
- Sons d'interface: 49
- Graphiques: 11
- Agents IA: 9
- Blocs: 23
- Pages 404: 4
- Casino: 6
- Textes animés: 3
- Chiffres animés: 1
- Bascules animées: 3
- Effets de défilement: 2

## Notes

- Read from the registry https://beui.dev/r/registry.json (each item's files) and the repository at commit ec2558417a2df1ac808fb8bfd7b875c27f43a054 (the preview scene of each item, components/previews/).
- beUI Pro (pro.beui.dev: premium blocks, landing templates, Pro mobile) has a paid licence: never fetched.
- beUI's theme item is not installed: border-strong → input, success → brand-3, warning → primary; scrollbar-hide and press become plain Tailwind classes.
- Gradient fills become flat tints, shadows, glows and blurred backdrops go, radii 16/24 become 12; colours map onto Dahomey's tokens.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- beui-bookshelf: gradient
- beui-arc-picker: gradient
- beui-color-picker: gradient, glow
- beui-button-metallic: gradient
- beui-button-stateful: gradient
- beui-popover: gradient
- beui-center-morph-modal: canvas colours
- beui-chromatic-text-reveal: gradient
- beui-text-shimmer: gradient
- beui-range-slider-ruler: gradient
- beui-treemap: canvas colours, gradient
- beui-candlestick-chart: gradient
- beui-volume-profile: canvas colours, gradient
- beui-status-bar: canvas colours, gradient
- beui-composition-chart: canvas colours
- beui-funnel-chart: canvas colours, gradient
- beui-liquidity-heatmap: canvas colours, gradient
- beui-bump-chart: canvas colours, gradient
- beui-order-book: gradient
- beui-returns-calendar: canvas colours
- beui-price-target-fan: gradient, canvas colours
- beui-crash: gradient, canvas colours
- beui-crash-balloon: gradient, canvas colours
- beui-crash-tower: gradient, canvas colours
- beui-mines: gradient, canvas colours
- beui-plinko: gradient, canvas colours
- beui-slide-game: gradient, canvas colours
- beui-download-button: gradient
- beui-context-meter: canvas colours, gradient
- beui-message-bubble: gradient, canvas colours
- beui-message: gradient, canvas colours
- beui-image-generation: canvas colours, gradient
- beui-agent-activity: gradient
- beui-ai-sidebar: canvas colours
- beui-chat-app: gradient, canvas colours
- beui-card-folder: gradient
- beui-knockout-wheel: gradient, canvas colours
- beui-knockout-bracket: canvas colours
- beui-availability-scheduler: canvas colours
- beui-flight-seat-map: gradient, canvas colours
- beui-dynamic-island: gradient
- beui-morphing-search-chips: gradient
- beui-morphing-tabs: gradient
- beui-attachment-upload: canvas colours
- beui-prediction-market: gradient
- beui-wallet-card: gradient
- beui-signup-form: gradient
- beui-card-dealer: gradient
- beui-feedback-widget: gradient

## Excluded

- twin of an item already imported: Dropdown menu (Glint, Hairline) (1): dropdown-menu
- twin of an item already imported: Image compare (Hairline) (1): before-after-slider
- twin of an item already imported: Timeline (Hairline) (1): timeline
- twin of an item already imported: Alert (Hairline) (1): alert
- twin of Dahomey's own Accordion (1): collapsible
- twin of an item already imported: Aspect ratio (Glint) (1): aspect-ratio
- twin of Dahomey's own Date range picker (calendar) (1): date-range-picker
- twin of Dahomey's own Card (1): card
- twin of an item already imported: Pagination (Glint) (1): pagination
- twin of an item already imported: Avatar group (Glint) (1): avatar-group
- twin of an item already imported: Breadcrumb (Hairline) (1): breadcrumb
- its effect is one the house style forbids: a cursor-tracked glare (a halo) is the whole effect (1): tilt-card
- twin of Dahomey's own Button (registry.json button) (1): button-base
- twin of Dahomey's own Magnetic (motion) (1): button-magnetic
- twin of an item already imported: Hold to confirm (Glint, Hairline) (1): hold-action-button
- twin of an item already imported: Slide to send (Hairline) (1): slide-action-button
- twin of Dahomey's own Marquee (motion) (1): marquee
- twin of Dahomey's own Tabs (1): tabs
- twin of Dahomey's own Switch (1): switch
- twin of Dahomey's own Input (1): input
- twin of Dahomey's own Select (the Select Morph variant is kept) (1): select
- twin of an item already imported: Combobox (Hairline) (1): combobox
- twin of an item already imported: Multi select (Hairline) (1): multi-select
- twin of Dahomey's own Checkbox (1): checkbox
- twin of Dahomey's own Radio group (1): radio
- twin of an item already imported: Sheet (Hairline) (1): bottom-sheet
- twin of Dahomey's own Active marker (motion: one highlight gliding between items) (1): shared-layout-bg
- twin of an item already imported: Folder tree (Glint) and tree view (Hairline) (1): file-tree
- at rest it shows only tick marks: its previews appear on hover alone, nothing to see in the catalogue (1): preview-rail
- twin of an item already imported: Dock with cursor magnification (HelpMarq) (1): dock
- twin of Dahomey's own Tooltip (1): tooltip
- twin of Dahomey's own Decode text (motion) (1): text-scramble
- twin of Dahomey's own Text effect (motion: text that writes itself in by character, word or line) (1): text-reveal
- twin of Dahomey's own Odometer (motion) (1): number-ticker
- twin of Dahomey's own Animated number (motion) (1): animated-number
- twin of Dahomey's own Toast (1): animated-toast-stack
- needs next-themes, which the site does not carry; Dahomey has its own light/dark switch (1): theme-toggle
- its effect is one the house style forbids: a colourful gradient wave (conic and radial gradients) is the whole transition (1): wave-reveal
- needs uqr, which the site does not carry; Dahomey already has a QR code (qr-card, on qrcode) (1): qr-code
- twin of an item already imported: Drawer (Glint) (1): drawer
- needs lenis, which the site does not carry, and takes over the page's scrolling (1): smooth-scroll
- needs lenis, which the site does not carry; twin of Dahomey's scroll-progress (1): scroll-progress
- needs lenis, which the site does not carry (1): scroll-to
- twin of an item already imported: Wheel picker (Hairline) (1): wheel-picker
- twin of Dahomey's own Table and data-table (the editable and async tables are kept) (1): table
- needs @paper-design/shaders-react, and its shaders are decorative gradients the house style forbids (1): shader-background
- its slides are shader backgrounds (decorative gradients): without them the scene is empty (1): cylinder-carousel
- twin of an item already imported: Loaders (AtomLoader, 591 of them; Glint loader) (1): loader
- twin of Dahomey's own Line and area charts (charts) (1): line-chart
- twin of Dahomey's own Bar chart (charts) (1): bar-chart
- twin of Dahomey's own Sparkline (charts) (1): sparkline
- twin of Dahomey's own Sankey (charts) (1): sankey-chart
- twin of Dahomey's own Donut chart (charts) (1): donut-chart
- twin of Dahomey's own Heatmap (charts: activity per day, GitHub style) (1): heat-calendar
- twin of an item already imported: Like pop (Glint) (1): like-button
- twin of an item already imported: Copy button (Hairline) (1): copy-button
- twin of an item already imported: Text morph (Hairline) (1): text-morph
- twin of an item already imported: Star and emoji rating (devl, branch mini/devl) (1): star-rating
- twin of an item already imported: Reaction bar (Glint) (1): reaction-picker
- twin of an item already imported: Confetti burst (devl, branch mini/devl) (1): confetti
- twin of Dahomey's own Voice orb (AI) (1): voice-orb
- twin of an item already imported: Voice note (Hairline) (1): voice-note
- twin of Dahomey's own Chat thread (AI) (1): message-scroller
- twin of Dahomey's own AI composer (AI) (1): prompt-input
- twin of an item already imported: Code block (Glint) (1): code-block
- twin of an item already imported: Approval card (Hairline) (1): approval-card
- twin of an item already imported: Diff review (Hairline) (1): file-diff
- twin of an item already imported: Tool call (Hairline) (1): tool-result
- twin of Dahomey's own Streaming text (motion) (1): streaming-response
- twin of an item already imported: Approval card (Hairline): a permission asked before a tool runs (1): tool-approval
- twin of an item already imported: Citation (Hairline) (1): citations
- twin of an item already imported: Reasoning trace (Glint) (1): reasoning-text
- twin of Dahomey's own Thinking indicator (motion) (1): thinking-shimmer
- a cryptocurrency swap (ETH, SOL tokens): crypto is curated out of Dahomey, as for the logos (1): swap
- twin of Dahomey's own Command palette (data) (1): command-palette
- twin of an item already imported: Drop zone (Hairline), upload tray (devl, branch mini/devl) (1): file-upload
- its demo shows real sports teams and their logos (trademarks); the trade ticket of the same page is kept (1): prediction-market-card
- twin of an item already imported: Input OTP (Glint) (1): otp-input
- its effect is one the house style forbids: a spotlight (a radial halo) that follows the cursor is the whole effect (1): not-found-spotlight

