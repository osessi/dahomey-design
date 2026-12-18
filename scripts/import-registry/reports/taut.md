# Taut UI import

Source: https://taut-ui.com (https://raw.githubusercontent.com/Williamlp-dev/taut-ui/4f3a821db63bd4ed5da7f965553a3f25438e3008/public/r/registry.json). Licence: MIT, Copyright (c) 2026 Williamlp-dev.

| | count |
| --- | --- |
| items in the source registry | 239 |
| imported | 21 |
| flagged for review | 0 |
| excluded | 176 |

## Categories

- Boutons: 3
- Cartes: 3
- Navigation et repliables: 5
- Choix et réglages: 4
- Champs et formulaires: 3
- États vides: 1
- Listes défilantes: 2

## Notes

- Read at commit 4f3a821db63bd4ed5da7f965553a3f25438e3008 of https://github.com/Williamlp-dev/taut-ui (public/r/<name>.json, the registry the site serves).
- Taut's components and motion helpers (ui/, lib/morph, lib/ripple, hooks) install with the particles that use them and are not listed: Dahomey lists its own primitive of each kind.
- success → brand-3, info → brand-2, warning → primary, destructive-container → destructive/12; radii 2xl/3xl → xl; drop shadows removed; check icons → Dahomey's rosette.

## Flagged for review

None.


## Excluded

- the project's own cn() helper (@/lib/utils) (1): utils
- Base UI re-export helper the particles do not use (4): csp-provider, direction-provider, merge-props, use-render
- near-twin variant of a primitive Dahomey and its imports already list (Watermelon, Calm UI, devl, vip/ui variants) (119): p-accordion-2, p-accordion-3, p-autocomplete-1, p-autocomplete-2, p-autocomplete-3, p-autocomplete-4, p-autocomplete-5, p-autocomplete-6, p-autocomplete-7, p-badge-1, p-badge-2, p-badge-3, p-badge-4, p-badge-5, p-badge-6, p-badge-7, p-badge-8, p-breadcrumb-1, p-breadcrumb-2, p-breadcrumb-3, p-breadcrumb-4, p-button-10, p-button-11, p-button-2, p-button-3, p-button-4, p-button-5, p-button-6, p-button-8, p-card-2, p-card-4, p-card-5, p-checkbox-1, p-checkbox-2, p-checkbox-3, p-checkbox-4, p-checkbox-5, p-checkbox-group-1, p-collapsible-2, p-collapsible-4, p-empty-1, p-empty-3, p-empty-4, p-field-1, p-field-3, p-field-4, p-form-1, p-input-1, p-input-10, p-input-2, p-input-3, p-input-4, p-input-5, p-input-6, p-input-7, p-input-8, p-input-9, p-kbd-1, p-kbd-2, p-kbd-3, p-kbd-4, p-number-field-1, p-number-field-2, p-number-field-3, p-number-field-5, p-pagination-2, p-pagination-3, p-radio-group-1, p-radio-group-2, p-radio-group-4, p-scroll-area-1, p-scroll-area-2, p-scroll-area-3, p-select-1, p-select-2, p-select-3, p-select-4, p-select-5, p-select-6, p-separator-1, p-separator-2, p-separator-3, p-sidebar-1, p-sidebar-2, p-sidebar-3, p-skeleton-1, p-skeleton-2, p-skeleton-3, p-slider-1, p-slider-2, p-slider-4, p-slider-5, p-slider-6, p-spinner-1, p-spinner-2, p-spinner-3, p-spinner-4, p-spinner-5, p-switch-1, p-switch-3, p-switch-4, p-switch-5, p-switch-6, p-switch-7, p-table-1, p-table-2, p-table-3, p-tabs-1, p-tabs-2, p-tabs-3, p-tabs-4, p-tabs-5, p-tabs-7, p-textarea-1, p-textarea-2, p-textarea-3, p-textarea-4, p-textarea-5, p-textarea-6
- shows only its trigger at rest (the dialog, drawer, sheet, popover, tooltip, toast, menu or command opens on click); Dahomey and its imports list open versions (46): p-alert-dialog-1, p-alert-dialog-2, p-alert-dialog-3, p-command-1, p-command-2, p-dialog-1, p-dialog-2, p-dialog-3, p-dialog-4, p-dialog-5, p-dialog-6, p-drawer-1, p-drawer-2, p-drawer-3, p-drawer-4, p-drawer-5, p-drawer-6, p-menu-1, p-menu-2, p-menu-3, p-menu-4, p-menu-5, p-menu-6, p-popover-1, p-popover-2, p-popover-3, p-popover-4, p-preview-card-1, p-preview-card-2, p-preview-card-3, p-sheet-1, p-sheet-2, p-sheet-3, p-sheet-4, p-sheet-5, p-sheet-6, p-toast-1, p-toast-2, p-toast-3, p-toast-4, p-toast-5, p-toast-6, p-tooltip-1, p-tooltip-2, p-tooltip-3, p-tooltip-4
- portrait photos of people; Dahomey's avatar and beUI's avatar group cover it (6): p-avatar-1, p-avatar-2, p-avatar-3, p-avatar-4, p-avatar-5, p-avatar-6

