# Form Builder import

Source: https://www.shadcn-form.com (https://github.com/shadcn-labs/form-builder (registry.json)). Licence: MIT, Copyright (c) 2025 Hasan Harman.

| | count |
| --- | --- |
| items in the source registry | 37 |
| imported | 4 |
| flagged for review | 0 |
| excluded | 31 |

## Categories

- Envois de fichiers ludiques: 2
- Champs de formulaire: 2

## Notes

- Read at commit 4fbae4ef98caa0296560e5749648305b9263f92a of https://github.com/shadcn-labs/form-builder. No new dependency.

## Flagged for review

None.


## Excluded

- duplicate: Dahomey combobox and the imported comboboxes (1): autocomplete
- duplicate: country pickers already imported (country-picker) (1): location-input
- duplicate: Dahomey signature items (1): signature-input
- duplicate: Dahomey signature pad (1): signature-pad
- card brand marks (Visa, Mastercard, Amex, Discover) drawn into it and gradient card faces; card-input already imported (Knowns) (1): credit-card
- duplicate: vip/ui colour picker (1): color-picker
- duplicate: React Aria token field, tag inputs (1): token-input
- duplicate: Knowns emoji picker (1): emoji-picker
- duplicate: transfer-list already imported (Helpmarq) (1): transfer-list
- duplicate: Dahomey/Hairline file upload (2): image-upload-dropzone, file-upload
- duplicate: cron-builder and cron-input already imported (1): cron-expression-builder
- duplicate: inline-edit already imported (1): inline-editable-field
- duplicate: sortable-stack already imported (beUI) (1): sortable-list-input
- duplicate: availability scheduler already imported (beUI, vip/ui) (1): availability-picker
- needs react-phone-number-input with country flags, for one item; phone fields already imported (1): phone-input
- needs timescape for one item; Dahomey date and time pickers (1): datetime-picker
- needs chrono-node (natural-language dates) for one item (1): smart-datetime-input
- duplicate: tag inputs already imported (1): tags-input
- duplicate: multi-select already imported (1): multi-select
- duplicate: password inputs already imported (1): password-input
- duplicate: star ratings already imported (1): rating
- zod schema helpers for the builder, not a visual item (1): validation-schemas
- layout for the auth blocks below, all excluded (1): auth-shell
- auth form wired to react-hook-form and a server route; Dahomey login screens exist (1): shadcn-auth
- wired to a hosted auth service (brand) (3): clerk-auth, supabase-auth, firebase-auth
- wired to a third-party auth library (brand) (1): better-auth
- react-hook-form form; Dahomey contact blocks exist (1): contact
- react-hook-form form; Dahomey newsletter blocks exist (1): newsletter

