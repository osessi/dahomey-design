# React Aria import

Source: https://react-aria.adobe.com (https://github.com/adobe/react-spectrum (starters/tailwind, docs examples)). Licence: Apache-2.0, Copyright 2019 Adobe.

| | count |
| --- | --- |
| items in the source registry | 13 |
| imported | 5 |
| flagged for review | 0 |
| excluded | 0 |

## Categories

- Dates et calendriers: 2
- Formulaires: 1
- Navigation: 1
- Applications: 1

## Notes

- Read at commit 04dc5c366c3015488f26852a005f1dc3bcc58bae of https://github.com/adobe/react-spectrum: starters/tailwind (src, TokenField story), the docs examples gallery and Calendar.mdx.
- React Aria Components 1.23.0, @internationalized/date and tailwindcss-react-aria-components are already site dependencies (vip/ui): nothing is added to package.json's dependencies.
- Starter components (button, field, popover, list box, select, calendar, token field) are installed with the listed items and not listed: Dahomey has its own primitives for them.
- Not imported, duplicates of Dahomey primitives or of imported sources: the other 50 starter components (AlertDialog, Breadcrumbs, Checkbox(Group), Color* ×8 (vip/ui color picker, wheel, swatch picker, field), ComboBox, CommandPalette, DateField, DatePicker, DateRangePicker, Dialog, Disclosure(Group), DropZone, FieldButton, Form, GridList, Link, Menu, Meter, Modal, NavigationTree, NumberField, ProgressBar, ProgressList, RadioGroup, SearchField, Separator, Sheet, Slider, Switch, Table (Dahomey data-table: sort, resize, reorder, virtualised), Tabs, TagGroup, TextField, TimeField, Toast, ToggleButton(Group), Toolbar, Tooltip, Tree, Wizard), and 5 of the 7 gallery examples: kanban (devl kanban-board, vip/ui kanban-01 on the same React Aria drag and drop), iOS list (beUI swipeable-list, Glint swipe-action), emoji picker (Knowns emoji-picker), ripple button (Taut p-button-1/7), CRUD plant table (Dahomey data-table + filter-bar, vip/ui customers/orders blocks).

## Flagged for review

None.


## Excluded

None.

