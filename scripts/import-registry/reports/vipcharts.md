# vip/ui charts import

Source: https://vip-ui.dev/charts (https://raw.githubusercontent.com/thevipinmishra/vip-ui/6c1ac0e763946d05ede280548b4b4cff39eb51d5/public/r/registry.json). Licence: MIT, Copyright (c) 2026 vip/ui contributors.

| | count |
| --- | --- |
| items in the source registry | 292 |
| imported | 59 |
| flagged for review | 0 |
| excluded | 219 |

## Categories

- Aires: 6
- Barres et histogrammes: 8
- Courbes et finance: 9
- Parts et hiérarchies: 10
- Nuages et cartes de chaleur: 11
- Distributions: 3
- Flux et réseaux: 3
- Interactifs: 9

## Notes

- Source: the registry served from the repository at commit 6c1ac0e (public/r).
- @tanstack/charts (MIT) stays an npm dependency: the charts are short definitions on its marks and transforms, which neither Recharts nor @kind-ui/charts has (violin, ridgeline, hexbin, contour, voronoi, force…).
- Series colours follow Dahomey's: primary, brand-2, brand-3, then foreground tints (as Dahomey's own charts, chart-core.ts). The chart frame's tooltip uses Dahomey's popover tokens.
- Charts that duplicate one Dahomey's charts or Kind UI's already list (plain area, bar, line, donut, radar, gauge, radial progress, sankey, box plot, histogram, scatter, waterfall) are left out; sources/vipcharts.items.json gives the twin of each.

## Flagged for review

None.


## Excluded

- not a chart: imported with vip/ui (sources/vipui.mjs), or the colour and font pages (206): accordion, agent-steps, alert, attachment, autocomplete, avatar, badge, border-beam, breadcrumbs, button-group, button-link, calendar, card, carousel, checkbox-group, checkbox, code-block, collapsible-panel, color-field, color-picker, color-swatch-picker, color-swatch, color-thumb, color-wheel, combo-box, command-palette, context-menu, conversation, copy-button, data-table, date-field, date-picker, date-range-picker, date-segment, description-list, dialog, disclosure, drop-zone, empty-state, event-calendar, field-styles, fieldset, file-trigger, form, grid-list, highlighter, icon-swap, inline-edit, input-group, kbd-code, layout-morph, lightbox, link, marquee, message, meter, native-select, number-field, otp-input, pagination, password-field, presence-list, presence, progress-bar, progress-ring, progressive-blur, prompt-input, qr-code, radio-group, range-calendar, rating-input, reasoning, resizable, response, scroll-area, scroll-fade, search-field, segmented-control, select, separator, sheet, sidebar, signature-pad, skeleton, slider, spinner, spotlight-card, stagger-group, stat, stepper, switch, table, tabs, tag-group, text-area, text-field, text-loop, text-reveal, text-scramble, text-shimmer, text-swap, time-field, timeline, toast, token-field, tool-call, toolbar, tooltip, tour, tree, typography, dashboard-01, stats-01, dashboard-02, status-01, dashboard-03, orders-01, order-01, logs-01, chat-01, agent-01, ai-search-01, login-01, login-02, signup-01, verify-01, reset-01, onboarding-01, checklist-01, settings-01, settings-02, billing-01, security-01, appearance-01, api-keys-01, integrations-01, landing-01, pricing-01, pricing-02, changelog-01, contact-01, not-found-01, help-01, article-01, product-01, checkout-01, invoice-01, customers-01, booking-01, availability-01, calendar-01, team-01, upload-01, files-01, projects-01, kanban-01, share-01, sign-01, issue-01, inbox-01, finance-01, deployments-01, trip-01, theme-gray, theme-red, theme-orange, theme-green, theme-teal, theme-cyan, theme-blue, theme-indigo, theme-violet, theme-plum, theme-pink, theme-bronze, theme-gold, gray, slate, sage, mauve, sand, red, orange, yellow, green, teal, cyan, blue, indigo, violet, plum, pink, bronze, gold, base, font-geist, font-inter, font-ibm-plex-sans, font-figtree, font-manrope, font-source-serif, font-newsreader, font-lora, font-geist-mono, font-jetbrains-mono, font-ibm-plex-mono
- duplicates Dahomey's chart-area (a single area over time) and Kind UI's area chart (1): chart-area-default
- duplicates Dahomey's chart-bar and Kind UI's bar chart (1): chart-bar-default
- duplicates Dahomey's chart-line and Kind UI's line chart (1): chart-line-default
- duplicates Dahomey's chart-donut (1): chart-pie-donut
- duplicates Dahomey's chart-radar and Kind UI's radar chart (1): chart-radar-default
- duplicates Dahomey's chart-radial and progress-ring (1): chart-radial-progress
- duplicates Dahomey's gauge (1): chart-radial-gauge
- duplicates Kind UI's scatter chart (1): chart-scatter-default
- duplicates Kind UI's histogram (1): chart-histogram
- duplicates Kind UI's box plot (1): chart-box-plot
- duplicates Dahomey's heatmap (a calendar of days tinted by activity) (1): chart-heatmap-calendar
- duplicates Dahomey's sankey and Kind UI's sankey chart (1): chart-sankey
- duplicates Kind UI's waterfall chart (1): chart-waterfall

