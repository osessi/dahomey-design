# karaUI import

Source: https://karaui.kamisama-v0.my.id (https://karaui.kamisama-v0.my.id/r/registry.json). Licence: MIT, Copyright (c) 2026 Saurabh Chauhan (beUI, original work), Copyright (c) 2026 kara (karaUI).

| | count |
| --- | --- |
| items in the source registry | 213 |
| imported | 18 |
| flagged for review | 6 |
| excluded | 195 |

## Categories

- Blocs d'application: 6
- Suivi et pilotage: 5
- Sections de site: 1
- Agents IA: 3
- Saisie: 1
- Dates et réservations: 2

## Notes

- Read from the registry https://karaui.kamisama-v0.my.id/r/registry.json (each item's files) and the repository at commit 226dd47fd9bda448c344da708137f83c423d5a6b (the preview scene of each item, components/previews/).
- karaUI is a fork of beUI: the items it shares with beUI are left to the beUI page; only its additions are candidates, and those Dahomey already lists elsewhere are left out as duplicates.
- Same transforms as beUI: border-strong → input, success → brand-3, warning → primary, chart-1..5 and violet → Dahomey's brand colours; flat fills, no shadows, glows or blurred backdrops, radii 6/8/12.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- karaui-branch-navigator: gradient
- karaui-conversation-history: gradient
- karaui-artifact-panel: gradient
- karaui-roadmap: gradient
- karaui-audit-trail: gradient
- karaui-performance-report: gradient

## Excluded

- beUI item karaUI kept (near-identical code): listed on the beUI page (123): tilt-card, button-base, button-stateful, button-magnetic, expanding-arrow-button, hold-action-button, slide-action-button, marquee, tabs, switch, input, select, select-morph, combobox, checkbox, radio, bottom-sheet, pull-to-refresh, shared-layout-bg, bounce-sidebar, animated-sidebar, preview-rail, dock, tooltip, context-menu, popover, popover-morph, morphing-modal, center-morph-modal, text-scramble, chromatic-text-reveal, text-reveal, text-shimmer, text-cascade, number-ticker, animated-number, animated-badge, action-swap-cascade, action-swap-blur, action-swap-roll, animated-toast-stack, theme-toggle, bouncy-accordion, drawer, smooth-scroll, scroll-progress, parallax, scroll-to, scroll-reveal, range-slider, range-slider-fluid, range-slider-wave, range-slider-bubble, range-slider-ruler, wheel-picker, sparkline, timeline, color-picker, pagination, copy-button, avatar-group, dropdown-menu, alert, breadcrumb, multi-select, card, collapsible, date-range-picker, table, table-editable, table-async, shader-background, cylinder-carousel, loader, message-bubble, message, message-scroller, prompt-input, todo-list, code-block, approval-card, file-diff, tool-result, streaming-response, image-generation, tool-approval, citations, agent-activity, reasoning-text, thinking-shimmer, agent-progress, context-meter, voice-orb, ai-sidebar, chat-app, infinite-masonry, notification-stack, project-folder, knockout-wheel, knockout-bracket, availability-scheduler, swap, dynamic-island, command-palette, morphing-search, expandable-action-bar, overflow-actions, expandable-tabs, morphing-tabs, swipeable-list, attachment-upload, file-upload, prediction-market, wallet-card, otp-input, signup-form, bloom-menu, feedback-widget, not-found-glitch, not-found-magnetic, not-found-spotlight, not-found-stacked, not-found-terminal
- duplicate: Dahomey Toast (and beUI's toast stack, of which it is a variant) (1): toast-promise
- duplicate: Dahomey charts (Graphiques, Evil Charts, vip/ui, Kind UI area charts) (1): chart-area
- duplicate: Dahomey bar charts (Graphiques, Evil Charts, vip/ui) (1): chart-bar
- duplicate: Dahomey line charts (Graphiques, Evil Charts, vip/ui) (1): chart-line
- duplicate: Dahomey Donut chart (and Hairline, Evil Charts) (1): chart-donut
- duplicate: radial charts of Cojeev and Evil Charts (1): chart-radial
- duplicate: contribution calendar: Dahomey calendar heatmap, Evil Charts heatmaps (1): chart-heatmap
- duplicate: Dahomey Gauge chart (1): chart-gauge
- duplicate: funnel charts of beUI, devl, Knowns UI and vip/ui (1): chart-funnel
- duplicate: beUI Sortable stack (same drag handle list) (1): sortable-list
- duplicate: tree views of Hairline, Glint, Cojeev, vip/ui (1): tree-view
- duplicate: Cojeev Resizable (1): resizable-panels
- duplicate: Hairline Image compare (1): image-compare
- duplicate: Dahomey tag input and Hairline Tag input (1): tag-input
- duplicate: devl star rating and vip/ui Rating input (1): rating
- duplicate: number fields of Cojeev, SmoothUI, vip/ui (1): number-stepper
- duplicate: carousels of Cojeev, SmoothUI, Watermelon, vip/ui (Embla) (1): carousel
- duplicate: vip/ui Tour (1): tour
- duplicate: hover cards of Cojeev and Glint (1): hover-card
- duplicate: Dahomey Kbd (1): kbd
- duplicate: Dahomey Dialog (1): dialog
- duplicate: progress bars of Cojeev, Glint, SmoothUI, vip/ui (1): progress
- duplicate: Dahomey Skeleton (1): skeleton
- duplicate: empty states of Hairline, vip/ui, Knowns UI, devl (1): empty-state
- duplicate: segmented controls of Hairline and vip/ui (1): segmented-control
- duplicate: Hairline Phone input and devl phone field (1): phone-input
- duplicate: Hairline Password input and vip/ui password field (1): password-input
- duplicate: Dahomey Textarea (1): textarea
- duplicate: Hairline Inline edit (1): inline-edit
- duplicate: toggle groups of Cojeev and SmoothUI (1): toggle-group
- duplicate: scroll areas of Cojeev, Glint, SmoothUI (1): scroll-area
- duplicate: Dahomey Accordion (1): accordion
- duplicate: menubars of Cojeev and SmoothUI (1): menubar
- duplicate: Dahomey Badge (1): badge
- duplicate: steppers of vip/ui, Watermelon, SmoothUI (1): stepper
- duplicate: Dahomey Date picker (1): date-picker
- duplicate: Dahomey mini calendar (1): calendar
- duplicate: wheel pickers: devl time wheel, vip/ui time field (beUI's wheel picker was a duplicate too) (1): time-picker
- quality 3: the scene is a post composer around an empty tinted box, the picker only shows once opened; Dahomey date picker and vip/ui time field cover it (1): date-time-picker
- duplicate: data tables of Dahomey Données, Cojeev and Watermelon (1): table-advanced
- duplicate: Dahomey Voice input (IA) (1): voice-input
- duplicate: Hairline Model picker and devl model switcher (1): model-selector
- duplicate: SmoothUI AI suggestions (1): prompt-suggestions
- duplicate: Knowns UI Message actions (1): message-actions
- duplicate: Hairline Comparison table (column that glides to the plan under the pointer, prices that roll) (1): comparison-table
- quality 3: its visual panel is a sketch of skeleton bars and dots; feature sections of Knowns UI, SmoothUI and devl cover it (1): feature-section
- duplicate: Knowns UI Blog grid (featured post and filterable grid) (1): blog-list
- duplicate: devl Status page and vip/ui status page (1): status-page
- duplicate: changelogs of devl, Knowns UI, Hairline and vip/ui (1): changelog
- duplicate: Glint Login form and devl sign-in card (1): login-form
- duplicate: settings screens of devl, Knowns UI and vip/ui (1): settings-page
- duplicate: Knowns UI Contact section and vip/ui contact block (1): contact-form
- duplicate: onboarding checklists of Hairline, Knowns UI and Watermelon (1): onboarding-checklist
- duplicate: CTA sections of Knowns UI and SmoothUI (1): cta-section
- duplicate: Knowns UI Logo cloud (and its sample is brand logos) (1): logo-cloud
- quality 3: below the steps, the demo strip is three blank tiles; step sections of Knowns UI and SmoothUI cover it (1): how-it-works
- duplicate: beUI Infinite masonry and Glint Brick gallery (1): image-gallery
- duplicate: newsletter blocks of Knowns UI, devl, Hairline, Watermelon (1): newsletter-section
- duplicate: devl Team grid (cards whose bio slides up on hover) and Knowns UI team grid (1): team-section
- quality 3: a generic long-form marketing block whose picture is a placeholder; Knowns UI and SmoothUI cover it (1): content-section
- duplicate: cookie consents of Hairline and Knowns UI (1): cookie-consent
- quality 3: at rest the preview is a navbar above empty placeholder bars; Cojeev already ships a navigation menu (1): navigation-menu
- duplicate: bento grids of Glint, Cojeev, Knowns UI, UI Layouts (1): bento-grid
- duplicate: Dahomey metric card (KPI tiles with rolling numbers) (1): stat-card
- duplicate: notification centres of devl and Knowns UI (1): notification-center
- duplicate: FAQ sections of Knowns UI, SmoothUI, devl, Hairline (1): faq-section
- duplicate: testimonial walls of Knowns UI, SmoothUI, Hairline (1): testimonial-wall
- duplicate: hero sections of Knowns UI, devl, UI Layouts (1): hero-section
- duplicate: footers of Knowns UI, devl, Hairline, SmoothUI (1): footer-section
- duplicate: Dahomey Event calendar (Calendrier) (1): event-calendar
- duplicate: pricing tables of devl, Hairline, SmoothUI, vip/ui (1): pricing-table
- duplicate: kanban boards of devl and vip/ui (1): kanban-board

