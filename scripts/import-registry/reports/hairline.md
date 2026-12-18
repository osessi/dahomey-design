# Hairline UI import

Source: https://hairlineui.com (https://hairlineui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Hairline UI.

| | count |
| --- | --- |
| items in the source registry | 1572 |
| imported | 128 |
| flagged for review | 75 |
| excluded | 1444 |

## Categories

- Interactions: 18
- Essentiels: 29
- Texte et chiffres animés: 7
- Sections marketing: 5
- Saisie avancée: 19
- Écrans d'application: 16
- Interfaces IA: 13
- Graphiques: 3
- Blocs d'application: 7
- Blocs de site: 11

## Notes

- Hairline's registry has no demos: previews come from the usage snippet of each docs page (hairlineui.com/ui/<name>), wrapped into a component. Handlers the snippet leaves to the app get an inert stand-in; a snippet that takes its data from the app (rows, orders, a user) is not faked, so the item is held back.
- Held back for want of a working preview: the items listed under « no working demo to preview it ». They are MIT and import cleanly; each needs a hand-written demo with sample data, then it can join (re-run the importer).
- Items other items install (number-roll, text-morph, input, avatar, icon-morph, wheel-picker, model-picker) stay, with a card that says they have no preview of their own.
- Flagged items: Hairline draws subtle material sheens with gradients and soft glows on many surfaces. They are kept as drawn and listed below for review; the four where the gradient fills the whole card were excluded.
- Sounds: several components play short interface sounds through ui-sounds.ts (Web Audio, off until the user interacts).

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- hairline-liquid-tabs: gradient
- hairline-voice-bar: gradient, canvas colours
- hairline-passkey-button: gradient, canvas colours
- hairline-video-player: gradient, glow, glass, canvas colours
- hairline-slide-to-send: gradient
- hairline-share-bar: gradient, glow
- hairline-tick-tape: glow, canvas colours
- hairline-dot-meter: glow
- hairline-balance-meter: glow, canvas colours
- hairline-liquid-log: gradient, glow, canvas colours
- hairline-signature-pad: glow, canvas colours
- hairline-token-bucket: gradient, glow
- hairline-release-train: glow
- hairline-time-overlap: glow
- hairline-multi-select: glow
- hairline-switch: glow
- hairline-slider: glow
- hairline-phone-input: canvas colours
- hairline-popover: glow
- hairline-dropdown-menu: glow
- hairline-dialog: glow
- hairline-sheet: glow
- hairline-avatar: glow
- hairline-shortcut-sheet: glass
- hairline-steps: glow
- hairline-waitlist-field: gradient
- hairline-code-input: gradient
- hairline-date-range-picker: gradient
- hairline-workflow-canvas: gradient
- hairline-wheel-picker: gradient
- hairline-morphing-chart: gradient, glow
- hairline-cron-input: gradient
- hairline-json-inspector: gradient, glow
- hairline-sparkline: gradient
- hairline-settings-form: glow
- hairline-csv-import: glow
- hairline-live-activity: glow
- hairline-theme-toggle: glow
- hairline-pricing-calculator: glow
- hairline-comparison-table: glow
- hairline-onboarding-checklist: gradient
- hairline-changelog-timeline: glow
- hairline-changelog-trace: glow
- hairline-changelog-scrubber: glow
- hairline-cookie-banner: glow
- hairline-newsletter-footer: gradient
- hairline-mention-menu: gradient, glow
- hairline-attachment-chip: gradient
- hairline-mode-switcher: glow
- hairline-model-picker: glow
- hairline-tool-call: gradient
- hairline-clarifying-question: glow
- hairline-plan: gradient
- hairline-task-log: gradient
- hairline-inline-rewrite: gradient
- hairline-earnings-chart: glow
- hairline-stage-bars: glow
- hairline-donut-chart: glow
- hairline-convert: canvas colours
- hairline-file-share: gradient
- hairline-cookie-consent: gradient
- hairline-terms: gradient
- hairline-waitlist: gradient
- hairline-username: gradient
- hairline-timeline: gradient, glow
- hairline-deck-hero: gradient
- hairline-metric-bento: gradient
- hairline-scale-pricing: gradient
- hairline-console-pricing: gradient
- hairline-tide-footer: canvas colours
- hairline-skyline-footer: canvas colours, gradient
- hairline-fluted-footer: canvas colours
- hairline-ridge-footer: canvas colours
- hairline-monolith-footer: canvas colours
- hairline-atlas-footer: canvas colours, gradient

## Excluded

- decorative gradient sheen on the whole card (1): folder
- the demo lays out badly (text column beside a dither strip) (1): dither-veil
- renders nothing until it is driven by an app (1): light-writing
- the demo needs a camera stream, the preview fails (1): camera-key
- renders an empty white card in a preview (1): live-qr
- lacquer gradients fill the card (3): pillar-chart, stage-timeline, track-player
- renders nothing until an app calls it (1): clear-to-dust
- the demo fails to render in a preview (12): textarea, date-picker, prompt-composer, web-research, streaming-answer, usage-limits, steps-chart, revenue-chart, area-chart, combo-chart, activity-heatmap, live-line-chart
- does not type-check: error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ undo: string; undoing: string; undone: str (1): action-receipt
- lays out as a narrow column at block width (1): page-header
- carries Hairline's own marketing copy and a hard yellow (1): cinema-hero
- icon set: Dahomey has its own icons (1293): icon-base, icons, icon-home, icon-search, icon-bell, icon-inbox, icon-calendar, icon-user, icon-folder, icon-copy, icon-eye, icon-lock, icon-settings, icon-terminal, icon-send, icon-trash, icon-mic, icon-branch, icon-check, icon-x, icon-plus, icon-minus, icon-chevron-down, icon-chevron-up, icon-chevron-left, icon-chevron-right, icon-chevrons-up-down, icon-arrow-right, icon-arrow-left, icon-arrow-up, icon-arrow-down, icon-arrow-up-right, icon-menu, icon-more, icon-undo, icon-refresh, icon-download, icon-upload, icon-loader, icon-file, icon-mail, icon-star, icon-users, icon-play, icon-pause, icon-sparkles, icon-shield-check, icon-zap, icon-sun, icon-moon, icon-globe, icon-alert, icon-circle-check, icon-clock, icon-tag, icon-pencil, icon-link, icon-image, icon-sliders, icon-message, icon-book-open, icon-eye-off, icon-info, icon-warning, icon-help, icon-circle-x, icon-circle-plus, icon-external-link, icon-share, icon-log-out, icon-log-in, icon-filter, icon-grid, icon-list, icon-sidebar, icon-maximize, icon-minimize, icon-grip, icon-heart, icon-bookmark, icon-pin, icon-paperclip, icon-archive, icon-layers, icon-gift, icon-package, icon-flag, icon-map-pin, icon-building, icon-briefcase, icon-rocket, icon-target, icon-lightbulb, icon-key, icon-receipt, icon-code, icon-command, icon-keyboard, icon-bot, icon-wand, icon-hash, icon-at-sign, icon-bar-chart, icon-trending-up, icon-pie-chart, icon-activity, icon-database, icon-server, icon-cloud, icon-phone, icon-camera, icon-video, icon-volume, icon-mic-off, icon-wifi, icon-monitor, icon-smartphone, icon-credit-card, icon-shopping-bag, icon-user-plus, icon-thumbs-up, icon-quote, icon-arrow-down-left, icon-arrow-down-right, icon-arrow-up-left, icon-arrow-left-right, icon-arrow-up-down, icon-chevrons-left, icon-chevrons-right, icon-corner-down-left, icon-arrow-undo, icon-arrow-redo, icon-square, icon-circle, icon-more-vertical, icon-zoom-in, icon-zoom-out, icon-panel-right, icon-circle-dot, icon-ban, icon-bell-ring, icon-bell-off, icon-mail-open, icon-messages, icon-message-circle, icon-thumbs-down, icon-user-check, icon-bold, icon-italic, icon-underline, icon-strikethrough, icon-type, icon-align-left, icon-list-checks, icon-pen-line, icon-scissors, icon-history, icon-folder-open, icon-file-code, icon-file-plus, icon-cloud-upload, icon-clipboard, icon-wallet, icon-landmark, icon-trending-down, icon-gauge, icon-headphones, icon-laptop, icon-volume-x, icon-skip-forward, icon-skip-back, icon-music, icon-sparkle, icon-braces, icon-git-merge, icon-git-pull-request, icon-shield, icon-unlock, icon-calendar-days, icon-timer, icon-flame, icon-droplet, icon-reply, icon-forward, icon-move, icon-sort-ascending, icon-sort-descending, icon-square-check, icon-toggle-left, icon-toggle-right, icon-columns, icon-table, icon-kanban, icon-layout-dashboard, icon-app-window, icon-highlighter, icon-eraser, icon-clipboard-check, icon-file-check, icon-file-image, icon-files, icon-folder-plus, icon-cloud-download, icon-save, icon-printer, icon-phone-call, icon-phone-off, icon-video-off, icon-send-horizontal, icon-user-minus, icon-user-x, icon-id-card, icon-badge-check, icon-smile, icon-crown, icon-shopping-cart, icon-banknote, icon-coins, icon-store, icon-truck, icon-ticket, icon-calculator, icon-qr-code, icon-line-chart, icon-percent, icon-cpu, icon-hard-drive, icon-battery, icon-plug, icon-bug, icon-brain, icon-puzzle, icon-fingerprint, icon-calendar-check, icon-alarm-clock, icon-hourglass, icon-map, icon-navigation, icon-compass, icon-plane, icon-circle-dashed, icon-octagon-alert, icon-bookmark-check, icon-star-half, icon-check-check, icon-mouse-pointer, icon-expand, icon-list-ordered, icon-heading, icon-align-center, icon-align-right, icon-unlink, icon-languages, icon-file-minus, icon-file-search, icon-file-spreadsheet, icon-folder-check, icon-sticky-note, icon-newspaper, icon-rss, icon-megaphone, icon-user-round, icon-users-round, icon-hand, icon-dollar-sign, icon-piggy-bank, icon-barcode, icon-gem, icon-tablet, icon-watch, icon-mouse, icon-wifi-off, icon-film, icon-image-plus, icon-repeat, icon-shuffle, icon-volume-1, icon-crop, icon-bar-chart-horizontal, icon-area-chart, icon-workflow, icon-webhook, icon-git-commit, icon-wrench, icon-scan-face, icon-shield-alert, icon-trophy, icon-award, icon-graduation-cap, icon-palette, icon-coffee, icon-calendar-plus, icon-book, icon-scale, icon-car, icon-cloud-rain, icon-snowflake, icon-leaf, icon-circle-pause, icon-circle-stop, icon-badge-alert, icon-life-buoy, icon-square-pen, icon-panel-left-close, icon-panel-left-open, icon-list-filter, icon-circle-minus, icon-asterisk, icon-power, icon-infinity, icon-list-tree, icon-list-todo, icon-message-square-plus, icon-bell-dot, icon-headset, icon-radio, icon-contact, icon-user-cog, icon-frown, icon-accessibility, icon-file-json, icon-folder-kanban, icon-clipboard-list, icon-clipboard-paste, icon-scroll-text, icon-notebook-pen, icon-library, icon-archive-restore, icon-images, icon-image-off, icon-pen-tool, icon-pipette, icon-ruler, icon-paintbrush, icon-component, icon-shapes, icon-git-fork, icon-split, icon-route, icon-flask-conical, icon-unplug, icon-radar, icon-signal, icon-sigma, icon-badge-percent, icon-hand-coins, icon-boxes, icon-package-open, icon-cookie, icon-shield-off, icon-telescope, icon-stamp, icon-sprout, icon-party-popper, icon-heart-pulse, icon-umbrella, icon-thermometer, icon-cloud-sun, icon-calendar-clock, icon-crosshair, icon-tv, icon-bluetooth, icon-bot-message-square, icon-brain-circuit, icon-audio-lines, icon-spell-check, icon-variable, icon-container, icon-git-compare, icon-message-circle-more, icon-message-circle-question, icon-mail-check, icon-phone-incoming, icon-file-down, icon-file-up, icon-file-lock, icon-image-up, icon-mouse-pointer-click, icon-pin-off, icon-bookmark-plus, icon-scan-line, icon-focus, icon-locate, icon-delete, icon-sun-moon, icon-moon-star, icon-chart-candlestick, icon-chart-scatter, icon-tags, icon-ticket-percent, icon-shirt, icon-warehouse, icon-monitor-smartphone, icon-webcam, icon-router, icon-battery-charging, icon-plug-zap, icon-hammer, icon-presentation, icon-clapperboard, icon-milestone, icon-signpost, icon-glasses, icon-gamepad, icon-dice, icon-bed, icon-utensils, icon-calendar-range, icon-user-search, icon-hand-heart, icon-dumbbell, icon-stethoscope, icon-pill, icon-paw-print, icon-train, icon-bike, icon-cloud-off, icon-cloud-lightning, icon-wind, icon-flower, icon-mountain, icon-palmtree, icon-heading-1, icon-heading-2, icon-pilcrow, icon-indent, icon-outdent, icon-align-justify, icon-wrap-text, icon-sync, icon-share-nodes, icon-arrow-down-to-line, icon-arrow-up-from-line, icon-move-horizontal, icon-circle-arrow-right, icon-panel-right-close, icon-panel-bottom, icon-zap-off, icon-mail-plus, icon-mail-x, icon-bell-plus, icon-phone-outgoing, icon-usb, icon-speaker, icon-projector, icon-cast, icon-satellite-dish, icon-file-audio, icon-file-video, icon-file-archive, icon-folder-input, icon-folder-search, icon-euro, icon-indian-rupee, icon-pound-sterling, icon-bitcoin, icon-circle-dollar-sign, icon-lock-keyhole, icon-shield-question, icon-user-round-plus, icon-footprints, icon-code-xml, icon-binary, icon-database-zap, icon-server-cog, icon-chart-spline, icon-cursor, icon-square-dashed, icon-flip-horizontal, icon-bus, icon-ship, icon-anchor, icon-tent, icon-sunrise, icon-cloud-snow, icon-rainbow, icon-waves, icon-tree-pine, icon-door-open, icon-sofa, icon-cake, icon-feather, icon-panel-top, icon-picture-in-picture, icon-grid-3x3, icon-blocks, icon-scan-search, icon-search-x, icon-text-cursor-input, icon-case-sensitive, icon-captions, icon-message-square-text, icon-heart-off, icon-power-off, icon-camera-off, icon-phone-missed, icon-calendar-x, icon-clock-alert, icon-user-pen, icon-package-check, icon-badge-dollar-sign, icon-siren, icon-circle-play, icon-rewind, icon-fast-forward, icon-disc, icon-podcast, icon-mic-vocal, icon-brackets, icon-network, icon-chart-gantt, icon-cable, icon-radio-tower, icon-atom, icon-corner-down-right, icon-move-vertical, icon-triangle, icon-key-square, icon-meh, icon-baby, icon-vote, icon-syringe, icon-hospital, icon-lamp, icon-pizza, icon-wine, icon-ice-cream, icon-medal, icon-swords, icon-factory, icon-construction, icon-luggage, icon-fuel, icon-earth, icon-sunset, icon-cloud-fog, icon-droplets, icon-dog, icon-cat, icon-bird, icon-fish, icon-shopping-basket, icon-layout-template, icon-layout-list, icon-rows, icon-panel-right-open, icon-panel-top-close, icon-panel-bottom-close, icon-gallery-vertical-end, icon-fold-horizontal, icon-unfold-horizontal, icon-fold-vertical, icon-unfold-vertical, icon-chevrons-up, icon-chevrons-down, icon-corner-up-left, icon-corner-up-right, icon-circle-arrow-left, icon-circle-arrow-up, icon-circle-arrow-down, icon-arrow-right-from-line, icon-arrow-right-to-line, icon-heading-3, icon-subscript, icon-superscript, icon-regex, icon-whole-word, icon-signature, icon-remove-formatting, icon-baseline, icon-book-open-text, icon-text-quote, icon-file-x, icon-file-warning, icon-folder-minus, icon-folder-x, icon-folder-lock, icon-folder-down, icon-folder-up, icon-mail-warning, icon-mail-search, icon-message-square-off, icon-star-off, icon-alarm-clock-off, icon-bookmark-x, icon-bookmark-minus, icon-lock-keyhole-open, icon-shield-x, icon-shield-plus, icon-scan-eye, icon-badge-x, icon-badge-info, icon-user-round-check, icon-user-round-x, icon-user-round-minus, icon-user-round-search, icon-chart-no-axes-combined, icon-database-backup, icon-server-off, icon-circle-percent, icon-japanese-yen, icon-vault, icon-paint-bucket, icon-hexagon, icon-octagon, icon-pentagon, icon-diamond, icon-flip-vertical, icon-blend, icon-contrast, icon-bring-to-front, icon-send-to-back, icon-git-branch-plus, icon-git-commit-vertical, icon-bug-off, icon-memory-stick, icon-battery-full, icon-battery-warning, icon-keyboard-off, icon-volume-off, icon-repeat-1, icon-square-play, icon-list-music, icon-list-video, icon-map-pinned, icon-map-pin-off, icon-map-pin-plus, icon-sailboat, icon-plane-takeoff, icon-plane-landing, icon-traffic-cone, icon-lightbulb-off, icon-wheat, icon-apple, icon-cherry, icon-carrot, icon-cup-soda, icon-cake-slice, icon-bandage, icon-bone, icon-magnet, icon-ghost, icon-panel-top-open, icon-panel-bottom-open, icon-arrow-left-from-line, icon-arrow-left-to-line, icon-arrow-up-to-line, icon-arrow-down-from-line, icon-square-x, icon-square-plus, icon-square-minus, icon-sliders-vertical, icon-reply-all, icon-voicemail, icon-message-circle-plus, icon-message-circle-x, icon-message-circle-off, icon-megaphone-off, icon-eye-closed, icon-shield-minus, icon-shield-ban, icon-scan-barcode, icon-file-diff, icon-file-pen, icon-file-clock, icon-folder-output, icon-folder-code, icon-archive-x, icon-clipboard-copy, icon-clipboard-x, icon-text-search, icon-list-plus, icon-list-x, icon-circle-user, icon-square-user, icon-bot-off, icon-message-square-code, icon-diff, icon-option, icon-cloud-alert, icon-hard-drive-download, icon-hard-drive-upload, icon-cloudy, icon-battery-medium, icon-bluetooth-off, icon-airplay, icon-package-plus, icon-package-x, icon-package-search, icon-ticket-check, icon-frame, icon-spline, icon-swatch-book, icon-scaling, icon-briefcase-medical, icon-pill-bottle, icon-microscope, icon-gavel, icon-door-closed, icon-calendar-off, icon-book-marked, icon-drumstick, icon-app-window-mac, icon-dock, icon-layout-panel-left, icon-layout-panel-top, icon-panels-top-left, icon-columns-3, icon-grid-2x2, icon-grip-horizontal, icon-separator-horizontal, icon-separator-vertical, icon-fullscreen, icon-shrink, icon-chevron-first, icon-chevron-last, icon-chevrons-down-up, icon-circle-chevron-up, icon-circle-chevron-down, icon-circle-chevron-left, icon-circle-chevron-right, icon-corner-left-down, icon-corner-left-up, icon-corner-right-down, icon-corner-right-up, icon-filter-x, icon-search-check, icon-search-code, icon-search-slash, icon-refresh-ccw, icon-refresh-cw-off, icon-arrow-down-a-z, icon-arrow-up-a-z, icon-arrow-down-0-1, icon-git-pull-request-closed, icon-git-pull-request-draft, icon-git-pull-request-create, icon-git-graph, icon-git-compare-arrows, icon-bug-play, icon-server-crash, icon-cloud-cog, icon-webhook-off, icon-logs, icon-parentheses, icon-square-code, icon-square-function, icon-square-slash, icon-square-arrow-right, icon-square-split-horizontal, icon-square-split-vertical, icon-equal, icon-copy-check, icon-copy-plus, icon-copy-x, icon-copy-minus, icon-clipboard-plus, icon-clipboard-minus, icon-clipboard-pen, icon-file-terminal, icon-file-cog, icon-file-key, icon-file-input, icon-file-output, icon-file-stack, icon-file-type, icon-file-question, icon-file-heart, icon-folder-git, icon-folder-cog, icon-folder-sync, icon-folder-tree, icon-folder-clock, icon-folder-archive, icon-folder-key, icon-folders, icon-table-of-contents, icon-table-properties, icon-table-cells-merge, icon-table-cells-split, icon-table-columns-split, icon-table-rows-split, icon-list-check, icon-list-collapse, icon-list-filter-plus, icon-list-minus, icon-replace, icon-heading-4, icon-divide, icon-text-cursor, icon-text-select, icon-a-arrow-up, icon-a-arrow-down, icon-case-upper, icon-case-lower, icon-notebook, icon-notebook-text, icon-book-open-check, icon-pencil-off, icon-save-off, icon-copyright, icon-equal-not, icon-mail-minus, icon-mail-question, icon-mailbox, icon-mails, icon-bell-minus, icon-message-square-more, icon-message-square-dot, icon-message-square-x, icon-message-square-warning, icon-message-square-heart, icon-message-square-reply, icon-message-square-share, icon-message-circle-code, icon-message-circle-heart, icon-user-round-cog, icon-user-round-pen, icon-smile-plus, icon-laugh, icon-shield-half, icon-shield-ellipsis, icon-globe-lock, icon-scan-qr-code, icon-scan-text, icon-badge, icon-badge-plus, icon-badge-help, icon-octagon-x, icon-circle-ellipsis, icon-chart-column-increasing, icon-chart-column-decreasing, icon-chart-column-stacked, icon-chart-bar-increasing, icon-chart-bar-decreasing, icon-trending-up-down, icon-file-chart-column, icon-file-chart-line, icon-file-chart-pie, icon-wallet-cards, icon-circle-power, icon-currency, icon-package-minus, icon-ticket-plus, icon-ticket-x, icon-tickets, icon-calendar-search, icon-calendar-sync, icon-calendar-cog, icon-calendar-minus, icon-timer-off, icon-timer-reset, icon-screen-share, icon-screen-share-off, icon-monitor-check, icon-monitor-off, icon-monitor-play, icon-monitor-cog, icon-headphone-off, icon-captions-off, icon-audio-waveform, icon-switch-camera, icon-aperture, icon-image-down, icon-image-play, icon-gallery-horizontal, icon-step-back, icon-step-forward, icon-gallery-thumbnails, icon-smartphone-charging, icon-smartphone-nfc, icon-tablet-smartphone, icon-vibrate, icon-vibrate-off, icon-bluetooth-connected, icon-battery-plus, icon-lasso, icon-brush, icon-paint-roller, icon-pencil-ruler, icon-group, icon-ungroup, icon-combine, icon-align-start-horizontal, icon-align-center-horizontal, icon-align-end-horizontal, icon-align-start-vertical, icon-align-center-vertical, icon-align-end-vertical, icon-heart-crack, icon-house-wifi, icon-house-plus, icon-map-pin-check, icon-map-pin-x, icon-map-pin-house, icon-locate-off, icon-waypoints, icon-cloud-moon, icon-cloud-drizzle, icon-flag-off, icon-recycle, icon-brain-cog, icon-square-arrow-left, icon-square-arrow-up, icon-square-arrow-down, icon-square-arrow-up-right, icon-square-chevron-left, icon-square-chevron-right, icon-square-chevron-up, icon-square-chevron-down, icon-square-menu, icon-square-activity, icon-square-mouse-pointer, icon-square-power, icon-rows-3, icon-chevrons-left-right, icon-chevrons-right-left, icon-arrow-down-z-a, icon-arrow-up-z-a, icon-arrow-up-0-1, icon-arrow-down-1-0, icon-import, icon-arrow-big-up, icon-arrow-big-right, icon-arrow-big-down, icon-arrow-big-left, icon-save-all, icon-wifi-high, icon-wifi-low, icon-wifi-zero, icon-signal-high, icon-signal-medium, icon-signal-low, icon-signal-zero, icon-battery-low, icon-file-scan, icon-file-sliders, icon-file-symlink, icon-file-user, icon-folder-pen, icon-folder-symlink, icon-folder-heart, icon-message-square-quote, icon-message-square-diff, icon-message-square-lock, icon-a-large-small, icon-heading-5, icon-heading-6, icon-list-start, icon-list-end, icon-list-restart, icon-replace-all, icon-handshake, icon-heart-handshake, icon-angry, icon-annoyed, icon-contact-round, icon-badge-minus, icon-ticket-minus, icon-tickets-plane, icon-hand-helping, icon-sticker, icon-ethernet-port, icon-hdmi-port, icon-microchip, icon-circuit-board, icon-bluetooth-searching, icon-nfc, icon-pc-case, icon-cctv, icon-satellite, icon-joystick, icon-printer-check, icon-monitor-x, icon-proportions, icon-ratio, icon-scale-3d, icon-move-3d, icon-rotate-3d, icon-axis-3d, icon-squircle, icon-ampersand, icon-pi, icon-slash, icon-scan, icon-rectangle-ellipsis, icon-circle-gauge, icon-circle-fading-plus, icon-gallery-vertical, icon-image-minus, icon-notepad-text, icon-notebook-tabs, icon-map-plus, icon-map-pin-minus, icon-navigation-off, icon-cloud-sun-rain, icon-eclipse, icon-orbit, icon-dna, icon-binoculars, icon-school, icon-skull, icon-arrow-down-up, icon-arrow-right-left, icon-arrow-down-narrow-wide, icon-arrow-up-wide-narrow, icon-arrow-down-to-dot, icon-arrow-up-from-dot, icon-move-diagonal, icon-move-diagonal-2, icon-iteration-cw, icon-iteration-ccw, icon-settings-2, icon-columns-4, icon-rows-4, icon-grid-2x2-check, icon-grid-2x2-plus, icon-grid-2x2-x, icon-panels-left-bottom, icon-panels-right-bottom, icon-panel-left-dashed, icon-panel-right-dashed, icon-message-circle-reply, icon-message-circle-warning, icon-message-circle-dashed, icon-message-square-dashed, icon-calendar-arrow-up, icon-calendar-arrow-down, icon-calendar-heart, icon-calendar-1, icon-book-text, icon-book-check, icon-book-plus, icon-book-lock, icon-book-user, icon-folder-closed, icon-folder-root, icon-folder-dot, icon-receipt-text, icon-pencil-line, icon-file-pen-line, icon-clipboard-pen-line, icon-chart-no-axes-column, icon-chart-no-axes-column-increasing, icon-chart-no-axes-column-decreasing, icon-chart-no-axes-gantt, icon-chart-network, icon-git-pull-request-arrow, icon-square-dashed-bottom-code, icon-square-dashed-kanban, icon-square-stack, icon-layers-2, icon-laptop-minimal, icon-laptop-minimal-check, icon-tv-minimal, icon-tv-minimal-play, icon-monitor-dot, icon-monitor-down, icon-monitor-up, icon-monitor-speaker, icon-cassette-tape, icon-disc-3, icon-gallery-horizontal-end, icon-image-upscale, icon-lasso-select, icon-stretch-horizontal, icon-stretch-vertical, icon-between-horizontal-start, icon-between-vertical-start, icon-scan-heart, icon-touchpad, icon-mouse-pointer-ban, icon-box, icon-cylinder, icon-cone, icon-pyramid, icon-cuboid, icon-square-percent, icon-square-divide, icon-square-equal, icon-square-asterisk, icon-circle-fading-arrow-up, icon-university, icon-hotel, icon-castle, icon-church, icon-car-front, icon-bus-front, icon-train-track, icon-trees, icon-cloud-hail, icon-sun-medium, icon-earth-lock, icon-wallet-minimal, icon-briefcase-business, icon-flashlight, icon-fire-extinguisher, icon-hard-hat, icon-chef-hat, icon-guitar, icon-test-tube-diagonal, icon-washing-machine, icon-cloud-lock, icon-cloud-check, icon-cloud-plus, icon-cloud-x, icon-cloud-clock, icon-cloud-key, icon-mail-lock, icon-mail-dot, icon-mail-clock, icon-mail-off, icon-mail-heart, icon-inbox-check, icon-inbox-plus, icon-inbox-dot, icon-inbox-lock, icon-inbox-x, icon-user-lock, icon-user-clock, icon-user-alert, icon-user-dot, icon-user-off, icon-user-heart, icon-users-plus, icon-users-minus, icon-users-check, icon-users-x, icon-users-lock, icon-database-lock, icon-database-check, icon-database-plus, icon-database-minus, icon-database-x, icon-database-alert, icon-database-off, icon-database-cog, icon-server-lock, icon-server-check, icon-server-plus, icon-server-x, icon-server-alert, icon-shield-lock, icon-shield-clock, icon-shield-dot, icon-shield-key, icon-key-plus, icon-key-x, icon-key-check, icon-key-off, icon-globe-check, icon-globe-alert, icon-folder-alert, icon-folder-off, icon-folder-open-dot, icon-file-dot, icon-file-off, icon-file-badge, icon-book-minus, icon-book-x, icon-book-key, icon-book-heart, icon-book-dashed, icon-bell-check, icon-bell-x, icon-bell-alert, icon-bell-lock, icon-calendar-lock, icon-calendar-alert, icon-calendar-dot, icon-alarm-clock-check, icon-alarm-clock-plus, icon-alarm-clock-minus, icon-clock-arrow-up, icon-clock-arrow-down, icon-credit-card-lock, icon-credit-card-check, icon-credit-card-plus, icon-credit-card-x, icon-credit-card-alert, icon-credit-card-off, icon-wallet-lock, icon-wallet-plus, icon-wallet-check, icon-wallet-x, icon-shopping-cart-plus, icon-shopping-cart-check, icon-shopping-cart-x, icon-package-lock, icon-package-alert, icon-message-circle-lock, icon-message-circle-dot, icon-message-circle-check, icon-message-square-check, icon-monitor-pause, icon-monitor-stop, icon-bookmark-lock, icon-bookmark-dot, icon-bookmark-off, icon-archive-check, icon-link-lock, icon-link-check, icon-live, live-icons, icon-live-menu, icon-live-chevron, icon-live-fold, icon-live-accordion, icon-live-sidebar, icon-live-inspector, icon-live-checkbox, icon-live-radio, icon-live-switch, icon-live-task, icon-live-add, icon-live-search, icon-live-edit, icon-live-view, icon-live-sort, icon-live-zoom, icon-live-fullscreen, icon-live-eye, icon-live-theme, icon-live-heart, icon-live-favorite, icon-live-bookmark, icon-live-pin, icon-live-flag, icon-live-thumbs-up, icon-live-thumbs-down, icon-live-follow, icon-live-cart, icon-live-calendar, icon-live-bell, icon-live-notify, icon-live-send, icon-live-receipt, icon-live-typing, icon-live-copy, icon-live-download, icon-live-upload, icon-live-uploading, icon-live-saved, icon-live-refresh, icon-live-link, icon-live-trash, icon-live-play, icon-live-audio, icon-live-repeat, icon-live-mic, icon-live-sound, icon-live-video, icon-live-call, icon-live-present, icon-live-record, icon-live-broadcast, icon-live-offline, icon-live-connecting, icon-live-plug, icon-live-charging, icon-live-lightbulb, icon-live-locate, icon-live-lock, icon-live-shield, icon-live-fingerprint, icon-live-generate, icon-live-thinking, icon-live-loading, icon-live-scan, icon-live-timer, icon-live-alarm, icon-live-terminal, icon-live-heartbeat, icon-live-volume, icon-live-mic-level, icon-live-brightness, icon-live-battery, icon-live-wifi, icon-live-signal, icon-live-storage, icon-live-droplet, icon-live-thermometer, icon-live-progress, icon-live-pie, icon-live-checklist, icon-live-countdown, icon-live-hourglass, icon-live-clock, icon-live-gauge, icon-live-star, icon-live-mood, icon-live-trend, icon-live-compass
- needs prompt-composer, which is excluded (the demo fails to render in a preview) (1): agent-playback
- needs textarea, which is excluded (the demo fails to render in a preview) (3): booking, feedback, subscription
- no working demo to preview it (123): mascot, integration-beam, leaderboard, seat-map, task-card, context-window, storage, not-found, delete-workspace, verify-code, create-password, poll, order-status, checkout, buy-box, referral, cart, pricing-plans, wallet, sidebar, activity-rings, trend-chart, chat-history, message-edit, chat-scroll, usage-meter, chat-notice, selection-actions, response-versions, code-block, expandable-answer, task-progress, command-output, thinking-trace, thinking-indicator, voice-input, agent-composer, sortable-list, live-cursors, toast-stack, command-palette, status-bars, integrations, notification-inbox, job-queue, domain-connect, webhooks, sudo-gate, team-members, ip-allowlist, backup-codes, env-editor, api-keys, doc-comments, filter-bar, kanban-board, data-table, weekly-hours, week-calendar, avatar-cropper, swipe-actions, magnifying-dock, logo-marquee, announcement-pill, scroll-story, feature-tabs, morphing-nav, steps-form, toggle-group, pagination, collapsible, tabs, skeleton, progress, badge, context-menu, hover-card, tooltip, rating-input, credit-card-input, currency-input, color-picker, checkbox, timezone-picker, time-picker, search-input, button, drain-away, shatter-away, burn-away, sand-away, image-crop, image-viewer, inpaint-brush, variant-pick, reeded-reveal, film-develop, grain-reveal, mist-reveal, scene-mixer, level-dial, hold-to-start, status-capsule, afterglow, stamp, lasso, goal-tape, streak-chain, tour-line, snowfall, pace, range-brush, compare-bars, threshold-line, lens-bars, add-to-cart, delete-undo, voice-orb, amount-field, float, shortcut-recorder, reactions, notification-bell

## Notes per item

- hairline-mascot: demo: 404 https://hairlineui.com/ui/mascot
- hairline-notification-bell: demo left out: its snippet takes `unread` from the app
- hairline-reactions: demo does not compile, left out
- hairline-shortcut-recorder: demo does not compile, left out
- hairline-float: demo does not compile, left out
- hairline-amount-field: demo left out: its snippet takes `amount` from the app
- hairline-delete-undo: demo does not compile, left out
- hairline-add-to-cart: demo does not compile, left out
- hairline-lens-bars: demo left out: its snippet takes `days` from the app
- hairline-threshold-line: demo left out: its snippet takes `days` from the app
- hairline-compare-bars: demo left out: its snippet takes `months` from the app
- hairline-range-brush: demo does not compile, left out
- hairline-pace: demo left out: its snippet takes `november` from the app
- hairline-snowfall: demo does not compile, left out
- hairline-tour-line: demo does not compile, left out
- hairline-streak-chain: demo left out: its snippet takes `doneToday` from the app
- hairline-goal-tape: demo left out: its snippet takes `subtotal` from the app
- hairline-lasso: demo does not compile, left out
- hairline-stamp: demo does not compile, left out
- hairline-afterglow: demo does not compile, left out
- hairline-status-capsule: demo does not compile, left out
- hairline-hold-to-start: demo does not compile, left out
- hairline-level-dial: demo left out: its snippet takes `temp` from the app
- hairline-scene-mixer: demo left out: its snippet takes `channels` from the app
- hairline-mist-reveal: demo does not compile, left out
- hairline-grain-reveal: demo does not compile, left out
- hairline-film-develop: demo does not compile, left out
- hairline-reeded-reveal: demo does not compile, left out
- hairline-variant-pick: demo does not compile, left out
- hairline-inpaint-brush: demo does not compile, left out
- hairline-image-viewer: demo does not compile, left out
- hairline-image-crop: demo does not compile, left out
- hairline-sand-away: demo does not compile, left out
- hairline-button: demo left out: its snippet takes `isSaving` from the app
- hairline-icon-morph: demo does not compile, left out
- hairline-input: demo left out: its snippet takes `error` from the app
- hairline-search-input: demo left out: its snippet takes `isFetching` from the app
- hairline-time-picker: demo left out: its snippet takes `time` from the app
- hairline-timezone-picker: demo left out: its snippet takes `timezone` from the app
- hairline-checkbox: demo left out: its snippet takes `some` from the app
- hairline-color-picker: demo left out: its snippet takes `color` from the app
- hairline-currency-input: demo left out: its snippet takes `price` from the app
- hairline-credit-card-input: demo left out: its snippet takes `setCanSubmit` from the app
- hairline-rating-input: demo left out: its snippet takes `rating` from the app
- hairline-tooltip: demo does not compile, left out
- hairline-hover-card: demo does not compile, left out
- hairline-context-menu: demo does not compile, left out
- hairline-badge: demo does not compile, left out
- hairline-avatar: demo left out: its snippet takes `members` from the app
- hairline-progress: demo left out: its snippet takes `percent` from the app
- hairline-skeleton: demo does not compile, left out
- hairline-tabs: demo does not compile, left out
- hairline-collapsible: demo does not compile, left out
- hairline-pagination: demo left out: its snippet takes `page` from the app
- hairline-toggle-group: demo does not compile, left out
- hairline-text-morph: demo left out: its snippet takes `saved` from the app
- hairline-number-roll: demo left out: its snippet takes `downloads` from the app
- hairline-steps-form: demo does not compile, left out
- hairline-morphing-nav: demo does not compile, left out
- hairline-feature-tabs: demo does not compile, left out
- hairline-scroll-story: demo does not compile, left out
- hairline-announcement-pill: demo does not compile, left out
- hairline-logo-marquee: demo does not compile, left out
- hairline-magnifying-dock: demo does not compile, left out
- hairline-swipe-actions: demo does not compile, left out
- hairline-wheel-picker: demo left out: its snippet takes `hour` from the app
- hairline-avatar-cropper: demo does not compile, left out
- hairline-week-calendar: demo does not compile, left out
- hairline-weekly-hours: demo left out: its snippet takes `schedule` from the app
- hairline-data-table: demo left out: its snippet takes `customers` from the app
- hairline-kanban-board: demo does not compile, left out
- hairline-filter-bar: demo does not compile, left out
- hairline-doc-comments: demo left out: its snippet takes `me` from the app
- hairline-api-keys: demo left out: its snippet takes `keys` from the app
- hairline-env-editor: demo left out: its snippet takes `vars` from the app
- hairline-backup-codes: demo left out: its snippet takes `codes` from the app
- hairline-ip-allowlist: demo left out: its snippet takes `rules` from the app
- hairline-team-members: demo does not compile, left out
- hairline-sudo-gate: demo does not compile, left out
- hairline-webhooks: demo does not compile, left out
- hairline-domain-connect: demo does not compile, left out
- hairline-job-queue: demo left out: its snippet takes `jobs` from the app
- hairline-notification-inbox: demo does not compile, left out
- hairline-integrations: demo does not compile, left out
- hairline-status-bars: demo does not compile, left out
- hairline-command-palette: demo does not compile, left out
- hairline-toast-stack: demo does not compile, left out
- hairline-live-cursors: demo does not compile, left out
- hairline-sortable-list: demo does not compile, left out
- hairline-agent-composer: demo does not compile, left out
- hairline-model-picker: demo left out: its snippet takes `model` from the app
- hairline-voice-input: demo does not compile, left out
- hairline-thinking-indicator: demo left out: its snippet takes `sentAt` from the app
- hairline-thinking-trace: demo left out: its snippet takes `startedAt` from the app
- hairline-command-output: demo left out: its snippet takes `lines` from the app
- hairline-task-progress: demo left out: its snippet takes `startedAt` from the app
- hairline-expandable-answer: demo left out: its snippet takes `rawMarkdown` from the app
- hairline-code-block: demo left out: its snippet takes `code` from the app
- hairline-response-versions: demo does not compile, left out
- hairline-selection-actions: demo left out: its snippet takes `note` from the app
- hairline-chat-notice: demo left out: its snippet takes `resetAt` from the app
- hairline-usage-meter: demo left out: its snippet takes `resetAt` from the app
- hairline-chat-scroll: demo left out: its snippet takes `busy` from the app
- hairline-message-edit: demo does not compile, left out
- hairline-chat-history: demo left out: its snippet takes `chats` from the app
- hairline-trend-chart: demo left out: its snippet takes `days` from the app
- hairline-activity-rings: demo left out: its snippet takes `week` from the app
- hairline-sidebar: demo left out: its snippet takes `children` from the app
- hairline-wallet: demo left out: its snippet takes `balance` from the app
- hairline-pricing-plans: demo left out: its snippet takes `plans` from the app
- hairline-cart: demo does not compile, left out
- hairline-referral: demo does not compile, left out
- hairline-buy-box: demo does not compile, left out
- hairline-checkout: demo does not compile, left out
- hairline-order-status: demo does not compile, left out
- hairline-poll: demo left out: its snippet takes `options` from the app
- hairline-create-password: demo left out: its snippet takes `email` from the app
- hairline-verify-code: demo does not compile, left out
- hairline-delete-workspace: demo does not compile, left out
- hairline-not-found: demo left out: its snippet takes `pathname` from the app
- hairline-storage: demo does not compile, left out
- hairline-context-window: demo left out: its snippet takes `contextItems` from the app
- hairline-task-card: demo does not compile, left out
- hairline-seat-map: demo left out: its snippet takes `rows` from the app
- hairline-leaderboard: demo left out: its snippet takes `user` from the app
- hairline-integration-beam: demo does not compile, left out

