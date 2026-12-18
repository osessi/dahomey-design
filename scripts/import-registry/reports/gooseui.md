# GooseUI import

Source: https://gooseui.pro (https://raw.githubusercontent.com/goosen-x/gooseui/04221b0b206fe507111ed7cad0d906961cae4a9e/registry.json). Licence: MIT, Copyright (c) 2024 GooseUI.

| | count |
| --- | --- |
| items in the source registry | 160 |
| imported | 21 |
| flagged for review | 6 |
| excluded | 124 |

## Categories

- Champs et formulaires: 2
- Navigation et recherche: 4
- Retours et chargements: 6
- Marketing: 2
- Médias et vidéo: 5
- Effets: 2

## Notes

- Read at commit 04221b0b206fe507111ed7cad0d906961cae4a9e of https://github.com/goosen-x/gooseui: each item's files (public/r/<name>.json, what the site's registry serves) and the scene its docs page shows under « Preview » (app/[locale]/(docs)/docs/…).
- The scenes' Russian copy is removed (English kept); next-intl's useLocale and the site's toasts are two small kit files in previews/kit/.
- Stock photos and videos of the docs (Unsplash, Mixkit, YouTube CC BY) are replaced by Dahomey's CC0 photos, Ganvié video and bot portraits.
- GooseUI primitives (button, input, badge, card, toast…) install with the listed items and are not listed: Dahomey lists its own primitive of each kind.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- gooseui-glitch-text: gradient
- gooseui-corner-badge: gradient
- gooseui-step-progress: gradient
- gooseui-paint-roller-loader: gradient
- gooseui-dashed-line: gradient
- gooseui-scratch-card: gradient, canvas colours

## Excluded

- duplicate of a Dahomey primitive: Tooltip (2): tooltip, hint
- duplicate of a Dahomey primitive: Dialog (1): dialog
- duplicate of an item already imported (origin/main or a mini/* branch): Sheet (Glint, Hairline, cojeev) (1): sheet
- needs next-themes, which Dahomey does not use (its own theme switcher) (2): theme-customizer, theme-transition
- duplicate of an item already imported (origin/main or a mini/* branch): Flip clock (Watermelon) (1): animated-timer
- the effect itself is a forbidden style (gradient, glow): moving light along the border (glow); Border Beam (SmoothUI) already listed (1): border-beam
- duplicate of an item already imported (origin/main or a mini/* branch): carousels (UI Layouts, calm UI, Avara) (1): carousel
- duplicate of a Dahomey primitive: Checkbox (1): checkbox
- duplicate of a Dahomey primitive: Switch (2): switch, switch-css
- duplicate of a Dahomey primitive: Label (1): label
- duplicate of a Dahomey primitive: Textarea (1): textarea
- duplicate of an item already imported (origin/main or a mini/* branch): Typographie (cojeev, onlyType) (1): typography
- its preview is only a trigger button; the banner it opens is fixed to the screen, outside any preview frame (1): promo-banner
- shows a trademark (product, network or service names): GitHub (2): github-star-dialog, github-stars
- duplicate of an item already imported (origin/main or a mini/* branch): Fenêtre modale morphée (beUI) (1): morphing-dialog
- a block of /docs/blocks, outside the requested pages (/docs/components and /docs/effects): only used by the header-morphing block (1): morphing-header
- shows a trademark (product, network or service names): Baseline logos of the web-platform-dx project, live data from api.webstatus.dev (1): baseline-status
- a block of /docs/blocks, outside the requested pages (/docs/components and /docs/effects) (5): features-grid, header-magazine, header-mega-menu, header-morphing, tap-coin
- duplicate of a Dahomey primitive: Scroll progress (motion) (1): scroll-progress
- duplicate of an item already imported (origin/main or a mini/* branch): Curseurs (beUI, Glint, calm UI) (1): slider
- duplicate of an item already imported (origin/main or a mini/* branch): Horloge à sept segments (AI Canvas) (1): digital-clock
- utility with nothing worth showing in a preview: a scrollbar style (1): scroll-container
- duplicate of a Dahomey primitive: Odometer (1): sliding-number
- duplicate of a Dahomey primitive: Booking (calendar) (1): booking-calendar
- duplicate of an item already imported (origin/main or a mini/* branch): Image compare (Hairline), Héros avant / après (devl) (1): compare-slider
- duplicate of a Dahomey primitive: Marquee (motion) (1): marquee
- duplicate of an item already imported (origin/main or a mini/* branch): Phone input (Hairline), Champ de numéro de téléphone (devl) (1): phone-input
- duplicate of an item already imported (origin/main or a mini/* branch): Sélecteur de quantité (Avara, AI Canvas) (1): quantity-slider
- duplicate of an item already imported (origin/main or a mini/* branch): Curseurs à deux poignées (beUI, Glint) (1): range-slider
- duplicate of an item already imported (origin/main or a mini/* branch): Répartition des notes (Chartory) (1): rating-breakdown
- duplicate of an item already imported (origin/main or a mini/* branch): Note en étoiles (devl) (1): rating
- duplicate of a Dahomey primitive: Signature pad (signature) (1): signature-pad
- its scene is three interview videos of real people (CC BY), and Dahomey has a single video to stand in (1): video-hover-preview
- duplicate of a Dahomey primitive: Autocomplete (données) (1): searchbar
- duplicate of an item already imported (origin/main or a mini/* branch): Confetti (devl) (1): confetti
- duplicate of an item already imported (origin/main or a mini/* branch): Cookie consent (Hairline, Watermelon, Knowns) (1): cookie-consent
- duplicate of an item already imported (origin/main or a mini/* branch): Copy Field Crimp (HelpMarq) (1): copy-field
- duplicate of a Dahomey primitive: Accordion (2): details-accordion, collapsible
- duplicate of an item already imported (origin/main or a mini/* branch): File upload (Hairline) (1): dropzone
- duplicate of an item already imported (origin/main or a mini/* branch): Onglets de commande d'installation (calm UI) (1): install-command
- a block of /docs/blocks, outside the requested pages (/docs/components and /docs/effects): only used by the header blocks (1): mega-menu
- duplicate of an item already imported (origin/main or a mini/* branch): Input OTP (Glint, cojeev) (1): otp-input
- duplicate of a Dahomey primitive: Progress ring (graphiques) (1): progress-ring
- duplicate of an item already imported (origin/main or a mini/* branch): grilles de points en onde (AtomLoader) (1): ripple-loader
- it follows the page's own scroll: inside a preview frame its rail never shows (1): scroll-spy
- shows a trademark (product, network or service names): social network names and logos; Share bar (Hairline) already listed (1): share-buttons
- duplicate of an item already imported (origin/main or a mini/* branch): frises (Glint, Avara, calm UI) (1): timeline
- duplicate of an item already imported (origin/main or a mini/* branch): Sommaire qui suit la lecture (Avara) (1): toc-scrollspy
- helper with no page of its own, kept only when a listed item needs it (13): use-file-drop, use-scroll-spy, theme-view-transition, use-keyboard-layout, ics, phone-countries, use-deferred-interaction, use-horizontal-wheel, use-keyboard-fit, use-near-viewport, use-scroll-threshold, use-sound-effects, use-global-styles
- duplicate of an item already imported (origin/main or a mini/* branch): Contributions, carte de chaleur (EvilCharts) (1): activity-heatmap
- duplicate of an item already imported (origin/main or a mini/* branch): Click Spark (cojeev) (1): click-sparks
- duplicate of an item already imported (origin/main or a mini/* branch): Bayer Waves (Glint), Champ tramé (Knowns) (1): dither-background
- duplicate of an item already imported (origin/main or a mini/* branch): Fondu au défilement (vip/ui) (1): fade-scroller
- duplicate of an item already imported (origin/main or a mini/* branch): Diagramme de Gantt (Chartory) (1): gantt-chart
- duplicate of a Dahomey primitive: Gauge (graphiques) (1): gauge
- duplicate of an item already imported (origin/main or a mini/* branch): Visionneuse d'images (vip/ui) (1): image-viewer
- the effect itself is a forbidden style (gradient, glow): blurred colour blobs (decorative gradient) (1): mesh-gradient
- duplicate of a Dahomey primitive: Radar (graphiques) (1): radar-chart
- duplicate of an item already imported (origin/main or a mini/* branch): Dial (onlyType) (1): rotary-dial
- duplicate of an item already imported (origin/main or a mini/* branch): Mot qui se transforme lettre à lettre (BJORK UI), Text Slot Rotate (HelpMarq) (1): rotating-text
- duplicate of an item already imported (origin/main or a mini/* branch): Scroll Reveal Paragraph (SmoothUI) (1): scroll-word-reveal
- duplicate of a Dahomey primitive: Animated number (motion) (1): stat-counter
- shows a trademark (product, network or service names): Google, Apple and Outlook calendars (1): add-to-calendar
- duplicate of an item already imported (origin/main or a mini/* branch): Separator (Glint, cojeev, calm UI) (1): separator
- duplicate of a Dahomey primitive: Skeleton (motion) (1): skeleton
- duplicate of an item already imported (origin/main or a mini/* branch): fils d'Ariane (Watermelon, calm UI) (1): breadcrumb
- duplicate of an item already imported (origin/main or a mini/* branch): Toggle (Glint, cojeev) (1): toggle
- duplicate of an item already imported (origin/main or a mini/* branch): contrôles segmentés (Hairline, vip/ui) (1): toggle-group
- duplicate of a Dahomey primitive: Tabs (1): tabs
- duplicate of an item already imported (origin/main or a mini/* branch): Theme toggle (Glint, Hairline, SmoothUI) (1): theme-toggle
- duplicate of an item already imported (origin/main or a mini/* branch): Cartes empilées au défilement (Avara) (1): stacking-cards
- utility with nothing worth showing in a preview: a layout utility; its preview is two stock-photo cards (1): adaptive-grid
- duplicate of a Dahomey primitive: Reveal (motion) (1): reveal-on-scroll
- duplicate of an item already imported (origin/main or a mini/* branch): Avatar group (Glint, beUI) (1): avatar-group
- duplicate of an item already imported (origin/main or a mini/* branch): Texte en cercle (Avara) (1): circular-text
- duplicate of an item already imported (origin/main or a mini/* branch): Combobox (Glint, cojeev) (1): combobox
- duplicate of an item already imported (origin/main or a mini/* branch): Context menu (Glint, cojeev) (1): context-menu
- duplicate of a Dahomey primitive: Data table (1): data-table
- duplicate of an item already imported (origin/main or a mini/* branch): iPhone Mockup (Glint) (1): device-frame
- duplicate of an item already imported (origin/main or a mini/* branch): Grille en maçonnerie (Avara) (1): masonry-grid
- duplicate of a Dahomey primitive: AI composer (1): prompt-input
- duplicate of a Dahomey primitive: Select (1): select
- duplicate of a Dahomey primitive: Token input (données) (1): tag-input
- duplicate of an item already imported (origin/main or a mini/* branch): Popover (Glint, cojeev) (1): popover
- duplicate of a Dahomey primitive: Avatar (1): avatar
- duplicate of a Dahomey primitive: Table (1): table
- duplicate of an item already imported (origin/main or a mini/* branch): barres de progression (calm UI, Watermelon) (1): progress
- duplicate of an item already imported (origin/main or a mini/* branch): indicateurs de chargement (AtomLoader, Andromeda) (1): spinner
- duplicate of an item already imported (origin/main or a mini/* branch): alertes (Watermelon, calm UI) (1): alert
- duplicate of an item already imported (origin/main or a mini/* branch): Field (Glint, cojeev) (1): field
- duplicate of an item already imported (origin/main or a mini/* branch): Form (Glint, cojeev) (1): form
- duplicate of an item already imported (origin/main or a mini/* branch): Input group (Glint, cojeev) (1): input-group
- duplicate of an item already imported (origin/main or a mini/* branch): groupes de boutons (Watermelon) (1): button-group
- duplicate of an item already imported (origin/main or a mini/* branch): pagination (Watermelon, calm UI) (1): pagination
- duplicate of an item already imported (origin/main or a mini/* branch): Item (Glint, cojeev) (1): item
- duplicate of an item already imported (origin/main or a mini/* branch): Alert dialog (Glint, cojeev) (1): alert-dialog
- duplicate of an item already imported (origin/main or a mini/* branch): Drawer (Glint, beUI) (1): drawer
- duplicate of an item already imported (origin/main or a mini/* branch): Menubar (cojeev, onlyType, SmoothUI) (1): menubar
- duplicate of an item already imported (origin/main or a mini/* branch): barres latérales (devl, Knowns) (1): sidebar
- duplicate of an item already imported (origin/main or a mini/* branch): Resizable (cojeev, onlyType) (1): resizable
- duplicate of an item already imported (origin/main or a mini/* branch): Aspect ratio (Glint) (1): aspect-ratio
- duplicate of a Dahomey primitive: Chart area / line / bar (graphiques) (1): chart
- duplicate of a Dahomey primitive: Calendar month, date picker (agenda) (1): calendar

