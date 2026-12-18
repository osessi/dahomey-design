# Lagune Ops import

Source: https://ui.neon.com (https://raw.githubusercontent.com/neondatabase/ui/1fa07747ee02f0540cdcc626f0d1dfdd92a548b9/packages/registry/registry.json). Licence: MIT, Copyright 2026 Databricks, Inc..

| | count |
| --- | --- |
| items in the source registry | 77 |
| imported | 16 |
| flagged for review | 1 |
| excluded | 41 |

## Categories

- Applications et espaces: 4
- Bases de données: 5
- Consommation et coûts: 7

## Notes

- Read at commit 1fa07747ee02f0540cdcc626f0d1dfdd92a548b9 of https://github.com/neondatabase/ui (packages/registry/registry.json and the files it lists).
- Previews: each component's own demo.tsx with its fixtures.ts.
- Vendor marks and names removed from visible copy; Hugeicons → lucide-react.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- neonui-autoscale-chart: gradient

## Excluded

- brand: the vendor's palette; Dahomey's tokens instead (1): neon-tokens
- brand: animates the vendor's logo mark (1): neon-loader
- duplicate: Dahomey sliders (third-party origin, @iamncdai) (1): elastic-slider
- brand: AI providers' logos and model names (2): model-select, thinking-model-select
- duplicate: assistantui-reasoning-effort (1): thinking-select
- duplicate: Dahomey AI messages (1): message
- duplicate: Dahomey chat bubbles (1): bubble
- duplicate: Dahomey AI markers (1): marker
- needs a package the site does not have: @shadcn/react (1): message-scroller
- duplicate: tool-call chips of hairline, knowns, vip, smoothui (1): tool-call-chip
- needs a package the site does not have: ai, @ai-sdk/react and streamdown (1): agent-chat
- needs a package the site does not have: streamdown (1): reasoning
- duplicate: glint-reasoning-trace, ns-timeline-reasoning-rail, vip-reasoning (1): chain-of-thought
- duplicate: Dahomey AI citations (1): inline-citation
- brand: client of the vendor's API (1): neon-client
- forbidden effect: grain-gradient wash shader (1): animated-wash
- duplicate: Dahomey colour pickers (and its preset swatches are the vendor palette) (1): color-picker
- brand: sign-in buttons of named identity providers (GitHub, Google) (1): auth-form
- forbidden effect: the vendor's hero shader: twinkling green and teal bars (glow, brand palette) (1): neon-aurora
- forbidden effect: decorative gradient field (the vendor's deck gradient) (1): mesh-gradient
- forbidden effect: the vendor's banner dot pattern in a green-to-amber gradient (1): banner-pattern
- forbidden effect: dot field coloured by gradient presets (1): dot-matrix-wave
- forbidden effect: drifting coloured blooms (glow) (1): halftone-bloom
- forbidden effect: its waking and error states are the gradient wash shader (1): preview-frame
- forbidden effect: the gradient wash shader and the logo loader are its whole look (1): provisioning-status
- brand: a cloud provider's region ids (1): region-card
- brand: a cloud provider's region ids and map (aws-…) (1): region-select
- needs a package the site does not have: globe.gl (1): region-globe
- not a component: a data hook without a visual (2): use-gateway-models, use-region-ping
- duplicate: devl-branch-graph (1): branch-tree
- needs a package the site does not have: anser (1): logs-viewer
- needs a package the site does not have: diff (1): branch-diff
- needs a package the site does not have: codemirror and @codemirror/lang-sql (1): sql-runner
- needs a package the site does not have: @codemirror/lang-sql (1): query-history
- duplicate: assistantui-checkpoint-history (1): checkpoint-timeline
- duplicate: knowns-settings-api-keys, vip-api-keys-01 (1): api-key-list
- duplicate: knowns, cojeev, ot activity feeds (1): activity-feed
- duplicate: hold-to-confirm of glint, hairline, ns-confirm-hold (1): confirm-dialog
- brand: its right half is the cloud-provider region map (1): create-project

