# GetUrUI import

Source: https://geturui.com (https://geturui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 geturui.com.

| | count |
| --- | --- |
| items in the source registry | 120 |
| imported | 49 |
| flagged for review | 5 |
| excluded | 57 |

## Categories

- Blocs de page: 10
- Articles, avis et publications: 12
- Messagerie: 4
- Tableaux de bord et accueil: 10
- Réglages et menus: 8
- Graphiques: 5

## Notes

- Read from GetUrUI's free registry https://geturui.com/r/registry.json and https://geturui.com/r/<name>.json (namespace @geturui); hashes in geturui.provenance.json. Nothing of @geturui-pro was requested.
- Listed: blocks, composed examples and charts Dahomey does not already have. GetUrUI's primitives install with them, unlisted: Dahomey already ships each of them.
- Tokens: surface → surface-1, surface-raised → surface-2, surface-sunken → background, ink → foreground, ink-muted/subtle → muted-foreground, volt → primary, ember → brand-2, success → brand-3, warning → primary, danger → destructive, info → brand-2, soft tints at 12%.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- geturui-line-charts-gradient-metric: gradient
- geturui-line-charts-step-annotations: gradient
- geturui-sparkline-stats: gradient
- geturui-stat-cards-sparkline: gradient
- geturui-stats-section: gradient

## Excluded

- GetUrUI's token stylesheet: its tokens are rewritten onto Dahomey's in each file (1): theme
- duplicate: Dahomey's alerts (r-alertes: Watermelon, Hairline, beUI…) (1): alert
- duplicate: context menus of n-menus (Glint, Hairline, beUI) (1): context-menu
- duplicate: Dahomey's Avatar and av-composants (1): avatar
- bundle of the four blog cards, each listed on its own (1): blog-cards
- duplicate: bottom sheets of r-fenetres (beUI, Hairline) (1): bottom-sheet
- duplicate: breadcrumbs of n-fil (Hairline, beUI) (1): breadcrumbs
- duplicate: calendars of c-selecteurs (Dahomey's agenda) (1): calendar
- duplicate: knowns' card-input (Champ de carte bancaire) (1): card-input
- bundle of the four chat examples, each listed on its own (1): chat-bubbles
- duplicate: Dahomey's Checkbox (1): checkbox
- duplicate: citations of ia-citations (Hairline, HelpMarq) (1): citations
- duplicate: code blocks of a-code (Glint, Cojeev, SmoothUI, vip/ui) (1): code-block
- duplicate: comboboxes of f-listes (Hairline, beUI) (1): combobox
- duplicate: Dahomey's command palette (n-commandes) (1): command-palette
- duplicate: date pickers of c-selecteurs (1): date-picker
- duplicate: Dahomey's Dialog (1): dialog
- duplicate: docks of n-docks (Cojeev, HelpMarq) (1): dock
- duplicate: Dahomey's donut chart (g-secteurs) (1): donut-chart
- duplicate: drawers of r-fenetres (beUI) (1): drawer
- duplicate: dropdown menus of n-menus (1): dropdown
- duplicate: file trees of n-arbres (devl, Glint, Hairline) (1): file-tree
- duplicate: beUI's funnel-chart (horizontal funnel with stage drop-offs, g-distributions) (1): funnel-chart
- bundle of the three integration cards, each listed on its own (1): integration-cards
- bundle of the four line charts, each listed on its own (1): line-charts
- quality: the free block ships no pictures, its tiles are placeholder pictograms (1): masonry-gallery
- duplicate: chat bubbles of ia-conversation and col-messagerie (1): message-bubble
- duplicate: stateful buttons of blocs-boutons (beUI button-stateful, Watermelon morphing-button) (1): morph-label
- duplicate: steppers of f-nombres (Avara quantity-stepper) (1): number-input
- duplicate: beUI's morphing-modal (r-fenetres) (1): morphing-modal
- duplicate: one-time code inputs of f-code (1): otp-input
- duplicate: paginations of n-pagination (1): pagination
- duplicate: password fields of f-code (1): password-input
- duplicate: popovers of n-menus (1): popover
- duplicate: Dahomey's AI composer and ia-saisie (1): prompt-input
- duplicate: Dahomey's RadioGroup (1): radio-group
- bundle of the five review cards, each listed on its own (1): review-cards
- duplicate: Dahomey's Select (1): select
- duplicate: beUI's composition-chart (100% stacked bars and areas, period detail, interactive legend; g-secteurs) (1): composition-chart
- bundle of the four social posts, each listed on its own (1): social-posts
- quality: its drawn photos are gradient scenes; flattened, they read as crude coloured squares (1): social-posts-image-grid
- bundle of the four stat cards, each listed on its own (1): stat-cards
- duplicate: steppers of n-etapes (1): stepper
- bundle of the three switch cards, each listed on its own (1): switch-cards
- duplicate: tags of f-etiquettes (1): tag-group
- duplicate: Dahomey's token input (f-etiquettes) (1): tag-input
- duplicate: multi-selects of f-listes (1): tag-select
- duplicate: Dahomey's Textarea (1): textarea
- bundle of the three theme switchers, each listed on its own (1): theme-switchers
- its accent swatches are GetUrUI's own palette (a lime « Volt »…): on Dahomey's tokens they collapse into duplicates, and Dahomey has its own ten-theme selector (1): theme-switchers-accent-density
- duplicate: Dahomey's own theme selector and the toggles of f-interrupteurs (1): theme-toggle
- forbidden effect: a glare that tracks the cursor across the card is the whole effect (1): tilt-card
- duplicate: Dahomey's Toast (1): toast
- duplicate: Dahomey's streaming text (ia-raisonnement) (1): streaming-response
- bundle of the three user menus, each listed on its own (1): user-menus
- bundle of the three welcome cards, each listed on its own (1): welcome-cards
- a page assembled from the nine free blocks, each listed on its own; no usage sub-section for whole landing pages (1): recipe-saas-landing-lite

