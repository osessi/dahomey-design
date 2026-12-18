# Avara UI import

Source: https://avaraui.com (https://avaraui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 AlgorizeTech.

| | count |
| --- | --- |
| items in the source registry | 235 |
| imported | 96 |
| flagged for review | 47 |
| excluded | 138 |

## Categories

- Calendriers et agenda: 7
- Agents IA: 6
- Messagerie: 4
- Boutons et formulaires: 4
- Navigation: 4
- Données et tableaux de bord: 5
- Commerce: 5
- Objets interactifs: 13
- Images et galeries: 7
- Carrousels: 6
- Frises chronologiques: 8
- Sections au défilement: 7
- Héros: 8
- Sections de site: 6
- Pages d'erreur: 2
- Textes animés: 3
- Surfaces animées: 1

## Notes

- Read from the registry https://avaraui.com/r/registry.json (each item's files) and the repository at commit 14a6d63ca940a3ba6782cba986d1d9a4c5415823 (the files an item imports from its registry dependencies, and the demo of src/preview/demos/).
- GSAP components are taken in their Motion builds; the three GSAP-only items (ai-chat-workspace, animated-list, animated-number) depend on the gsap package, GSAP Standard 'no charge' license (https://gsap.com/standard-license), allowed for them only.
- Gradient fills become flat tints, shadows, glows and blurred backdrops go, radii 16/24 become 12; colours map onto Dahomey's tokens; stock photos become Dahomey renders.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- avara-action-buttons: gradient
- avara-arc-process: gradient
- avara-bento-cascade-hero: gradient
- avara-bento-showcase: gradient
- avara-book-appointment: gradient
- avara-book-flip: gradient
- avara-booking-card: gradient
- avara-breathe-hero: gradient
- avara-carousel: gradient
- avara-cash-calendar: gradient, canvas colours
- avara-circular-text: gradient
- avara-collage-hero: gradient
- avara-conversation-timeline: gradient
- avara-counter-section: gradient
- avara-dashboard: gradient
- avara-design-components-folder: gradient
- avara-design-folder-cards: gradient
- avara-error: gradient
- avara-fashion-hero: gradient
- avara-flow-gallery: gradient
- avara-flowchart: gradient
- avara-folder: glass
- avara-gallery: gradient
- avara-heart-signal: gradient, canvas colours
- avara-hero-carousel: gradient
- avara-honeycomb-hero: gradient
- avara-live-pulse-pill: gradient
- avara-navbar: gradient
- avara-network-graph: gradient
- avara-newsletter: gradient
- avara-not-found: gradient
- avara-portfolio-showcase: gradient
- avara-pricing: gradient
- avara-profile-card: gradient
- avara-radial-orbital-timeline: gradient
- avara-scale-picker: gradient
- avara-secure-envelope: gradient
- avara-solar-snapshot-hero: gradient
- avara-split-flap: gradient
- avara-split-stepper: gradient
- avara-support-hero: gradient
- avara-timeline-cable: gradient
- avara-timeline-dial: gradient
- avara-timeline-ruler: gradient
- avara-top-destinations: gradient
- avara-waitlist: gradient
- avara-wallet: gradient

## Excluded

- helper module, not a component (shipped inside the items that use it) (1): accent
- duplicate of Accordion (Dahomey primitive, and many imported accordions) (1): accordion
- GSAP build: taken as its Motion build (action-buttons-motion), the same component in the same file (1): action-buttons
- not a component: a Claude Code skill that teaches the coding agent to use the source registry (1): agent-skill
- not a component: a Cursor rule that teaches the coding agent to use the source registry (1): agent-skill-cursor
- GSAP build: taken as its Motion build (ai-chat-motion), the same component in the same file (1): ai-chat
- duplicate of Alert (Watermelon alerts, Dahomey toast and banners) (1): alert
- the source's own FAQ about installing its registry (its install command and licence), and a duplicate of the ten imported FAQ sections (1): animated-faq
- visuals of the source's own FAQ (its install command, its licence certificate) (1): animated-faq-visuals
- duplicate of Text animations (Animations de texte family: typewriter, scramble, rotating words) (1): animated-typography
- plays a commercial song by a real artist (no free stand-in track) (1): audio-player
- duplicate of Avatar group (beUI, Glint) (1): avatar-stack
- does not type-check: error TS2304: Cannot find name 'c'. (1): brand-bridge
- duplicate of Breadcrumb (imports) (2): breadcrumb, breadcrumb-flow
- duplicate of Button (Dahomey primitive) (1): button
- duplicate of Card (Dahomey primitive) (1): card
- GSAP build: taken as its Motion build (card-stack-motion), the same component in the same file (1): card-stack
- duplicate of Card stack (imports) (1): card-stack-motion
- GSAP build: taken as its Motion build (carousel-3d-motion), the same component in the same file (1): carousel-3d
- duplicate of Charts (Dahomey Données: 4 chart collections) (1): chart
- helper hook, not a component (shipped inside the items that use it) (1): chart-tokens
- duplicate of Progress ring (many imports) (1): circular-progress
- duplicate of Accordion / collapsible (Dahomey primitive) (1): collapsible
- duplicate of Colour picker (beUI, VIP UI) (1): color-picker
- duplicate of Command palette (Dahomey and imports) (1): command-palette
- one look of Secure envelope (listed there), not a separate component (1): confidential-folder
- duplicate of Context menu (Origin-style imports: ot-context-menu, smooth) (1): context-menu
- duplicate of Copy button (Hairline) (1): copy-button
- duplicate of Countdown (imports) (1): countdown
- duplicate of the imported CTA sections, and it shows App Store / Google Play badges (1): cta-section
- duplicate of Cursor effects (15 imported cursors; its glow and spotlight variants are forbidden effects) (1): cursor-animation
- its sources and outputs are real brand logos (Google Play, Stripe…) (1): data-flow
- shared scene, not a component on its own (shipped inside the Design folder items) (1): design-folder-scene
- a board of real products and their logos (Dribbble, Vercel, Supabase…) (1): designs-toolkit
- duplicate of Dialog (Dahomey primitive) (2): dialog, modal
- GSAP build: taken as its Motion build (dock-motion), the same component in the same file (1): dock
- duplicate of Dock (HelpMarq, smoothui, Watermelon) (1): dock-motion
- GSAP build: taken as its Motion build (draggable-card-list-motion), the same component in the same file (1): draggable-card-list
- duplicate of Drawer (several imported drawers) (1): drawer
- GSAP build: taken as its Motion build (fan-stack-motion), the same component in the same file (1): fan-stack
- duplicate of Fan stack (imports) (1): fan-stack-motion
- the source's own FAQ about installing its registry, and a duplicate of the ten imported FAQ sections (1): faq-section
- a red halo behind the product (forbidden glow) and a layout that overlaps itself in a card (1): flavour-carousel
- GSAP build: taken as its Motion build (folder-motion), the same component in the same file (1): folder
- duplicate of the 17 imported footers, and its defaults are the source's own wordmark and brand social logos (1): footer
- GSAP build: taken as its Motion build (gallery-motion), the same component in the same file (1): gallery
- glassmorphism surface (frosted and liquid glass): forbidden outside the dedicated glass section (1): glass-panel
- GSAP build: taken as its Motion build (guest-morph-motion), the same component in the same file (1): guest-morph
- the source's own homepage hero (its name, GitHub stars, stack logos) (2): hero, homepage-hero
- no demo on the source and nothing to show without one (2): horizontal-rail, scroll-accordion-showcase
- 26 brand logos (Google, GitHub, Apple…): trademarks, and Dahomey already ships its Logos collection (1): icons
- duplicate of Before/after compare (Dahomey image-compare) (1): image-compare
- duplicate of Input (Dahomey primitive) (1): input
- duplicate of Item row (Dahomey primitives) (1): item
- GSAP build: taken as its Motion build (kanban-board-motion), the same component in the same file (1): kanban-board
- duplicate of Kanban board (VIP UI, imports) (1): kanban-board-motion
- duplicate of Kbd (Dahomey primitive) (1): kbd
- duplicate of Loaders (AtomLoader, 591) (1): loader
- duplicate of Login form / Sign-in card, and its social buttons are brand logos (Google, Apple, GitHub) (1): login-form
- bento whose cards glow under the pointer (forbidden halo effect) (1): magic-bento
- duplicate of Marquee (Dahomey, VIP UI, Glint) (1): marquee
- GSAP build: taken as its Motion build (masonry-grid-motion), the same component in the same file (1): masonry-grid
- GSAP build: taken as its Motion build (memories-card-motion), the same component in the same file (1): memories-card
- duplicate of Menubar (imported menubars) (1): menubar
- device frames of real phone brands (iPhone, Samsung, Pixel), and its demo needs site code (1): mobile-mockup
- driven by the page scroll: in a preview it is an empty frame (1): modern-scroll-stack
- duplicate of Navigation menu (imported navbars) (1): navigation-menu
- GSAP build: taken as its Motion build (newsletter-motion), the same component in the same file (1): newsletter
- duplicate of OTP input (Dahomey input-otp and imports) (1): otp-input
- duplicate of Pagination (Watermelon, imports) (1): pagination
- a grid of brand logos: trademarks (1): platform-grid
- duplicate of Popover (Dahomey and imports) (1): popover
- no demo on the source, and the bare component shows an empty card (1): product-card
- duplicate of the imported profile pages, and its links are brand social logos (1): profile-page
- duplicate of Progress bars and rings (many imports) (1): progress
- duplicate of Radio group (Dahomey primitive and Watermelon variants) (1): radio-button
- duplicate of Range sliders (beUI, Watermelon) (1): range-slider
- duplicate of Signup form, and its social buttons are brand logos (Google, Apple, GitHub) (1): register-form
- duplicate of Resizable panels (Dahomey and imports) (1): resizable
- duplicate of the 13 imported testimonial sections, and it embeds a third-party YouTube video (1): reviews
- ribbons of real brand logos (Google, Spotify, Apple, Nike…) (1): ribbon-drift
- duplicate of Scroll area (imports) (1): scroll-area
- duplicate of Select (Dahomey primitive) (1): select
- duplicate of Sidebar (ten imported sidebars) (1): sidebar
- duplicate of Skeleton (Dahomey and imports) (1): skeleton
- duplicate of Social links (imports; brand logos) (1): social-links
- duplicate of Toast (Dahomey primitive) (2): sonner, toast
- GSAP build: taken as its Motion build (split-flap-motion), the same component in the same file (1): split-flap
- its pictures stay empty in a preview (masked squircles show nothing) (1): squircle-carousel
- duplicate of Star rating (devl, VIP UI) (1): star-rating
- duplicate of Stepper (nine imported steppers) (1): stepper
- GSAP build: taken as its Motion build (sticky-scroll-stack-motion), the same component in the same file (1): sticky-scroll-stack
- no demo on the source: the bare component asks for its data (1): support-dashboard
- duplicate of Table (Dahomey primitive, data tables) (1): table
- a row of brand logos (frameworks and services): trademarks (1): tech-stack
- duplicate of Terminal (Dahomey terminal, smoothui) (1): terminal
- duplicate of Text animations (Animations de texte family) (1): text-animation
- tilt card with a moving glare (forbidden effect), and a duplicate of the imported tilt cards (1): tilted-card
- duplicate of Switch (Dahomey primitive) (1): toggle
- duplicate of Toggle group / segmented control (imports) (1): toggle-group
- duplicate of Tooltip (Dahomey primitive) (1): tooltip
- GSAP build: taken as its Motion build (top-destinations-motion), the same component in the same file (1): top-destinations
- internal primitive of the source, shipped as a file inside every item that uses it (Dahomey has its own primitives) (10): ui-accordion, ui-animated-icons, ui-avatar, ui-badge, ui-button, ui-card, ui-code-renderer, ui-codeblocks, ui-sheet, ui-slider
- glassmorphism slide viewer: forbidden outside the dedicated glass section (1): ui-fluid-glass-slider
- liquid glass refraction surface: forbidden outside the dedicated glass section (items that use it ship it as an internal file) (1): ui-liquid-glass
- duplicate of Multi select (beUI, Watermelon) (1): ui-multi-select
- duplicate of File upload (Hairline, Watermelon, smoothui) (1): upload
- its orbit is made of real product logos (Slack, HubSpot, Stripe, Notion, PayPal, GitHub) (1): user-graph
- duplicate of Tabs (Dahomey primitive) (1): vertical-tabs
- plays a third-party film trailer and YouTube embeds (no free stand-in video) (1): video-player
- loads the proprietary JW Player library from its CDN (1): video-player-jw
- duplicate of Voice note (Hairline, Watermelon) (1): voice-note
- duplicate of Setup wizard (devl) (1): wizard
- imports site code it does not ship: @/lib/registry (from demos/component-wall-demo.tsx), @/constants/component-wall (from demos/component-wall-demo.tsx) (1): component-wall
- imports site code it does not ship: @/lib/registry (from demos/custom-code-block-demo.tsx) (1): custom-code-block
- needs geojson, leaflet, react-leaflet, which the site does not carry (1): data-maps
- needs leaflet, react-leaflet, which the site does not carry (1): fleet-map
- needs @hookform/resolvers, react-hook-form, zod, which the site does not carry (1): form
- needs maplibre-gl, which the site does not carry (1): maps
- needs next-themes, which the site does not carry (2): particle-canvas, theme-switcher
- needs qrcode.react, which the site does not carry (1): qr-code-generator
- needs jsqr, which the site does not carry (1): qr-code-reader
- needs plyr, which the site does not carry (1): video-player-plyr

