# Knowns UI import

Source: https://knowns-ui.com (https://knowns-ui.com/r/registry.json). Licence: MIT, Copyright (c) 2026 Knowns Lab.

| | count |
| --- | --- |
| items in the source registry | 265 |
| imported | 138 |
| flagged for review | 57 |
| excluded | 28 |

## Categories

- Agents: 7
- Exécutions et revues: 9
- Chat: 10
- CRM: 3
- Analytique: 4
- Compte et réglages: 16
- Espace de travail: 7
- Contenu: 6
- Éducation: 2
- Structure de site et d'app: 6
- Marketing: 19
- Modèles: 2
- Illustrations: 6
- Arrière-plans: 14
- Actions: 2
- Formulaires: 7
- Affichage de données: 11
- Retours: 1
- Fenêtres: 1
- Effets: 3
- Animations de texte: 2

## Notes

- Free tier only: an item had to be served by the free registry and listed as Free in Knowns' index (MCP list_components, tier free = llms.txt). template-saas-landing and template-waitlist-landing are served but not listed: left out.
- Pro items (Event Calendar, CRM template, Agent Build…) were never fetched or read.
- Libraries and Knowns' own primitives (button, input, menu, dialog…) are installed with the blocks that need them but not listed: Dahomey has its own.
- Third-party marks (lib/knowns/icons data, social network silhouettes) are emptied: Knowns' neutral glyphs show instead.
- Reviewed and not listed (installed when needed): team-switcher (a closed trigger at rest; Dahomey's sidebar switchers cover it); user-menu (an avatar alone at rest; the menu only opens on click); role-picker (a closed select at rest, a near twin of Dahomey's select); footer-minimal (one line of links: a near twin of the other footers); footer-columns (a near twin of Site footer (columns, newsletter, legal)); release-path (scroll-driven: the line draws as the page scrolls, a fixed preview shows a sliver).
- Every listed item renders through a demo written for Dahomey with Knowns' documented usage and French sample content; an item without one is not listed.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- knowns-agent-fleet: gradient, glow
- knowns-agent-graph: gradient, glow
- knowns-agent-handoff: gradient, glow
- knowns-agent-lanes: glow
- knowns-agent-monitor: gradient, glow
- knowns-agent-plan: glow
- knowns-ai-answer: glow
- knowns-permission-request: gradient
- knowns-area-trend-card: glow
- knowns-activity-feed: glow
- knowns-ascii-field: canvas colours
- knowns-contours: canvas colours
- knowns-cube-field: canvas colours
- knowns-dither-field: canvas colours
- knowns-dither-wave: canvas colours
- knowns-dot-ripple: canvas colours
- knowns-dot-spotlight: gradient
- knowns-flickering-grid: canvas colours
- knowns-halftone-drift: canvas colours
- knowns-node-field: canvas colours
- knowns-perspective-grid: gradient
- knowns-rain-field: canvas colours
- knowns-catalog-grid: gradient, glow
- knowns-changelog-feed: glow
- knowns-search-results: glow
- knowns-error-pages: glow
- knowns-display-heading: gradient
- knowns-faq-section: glow
- knowns-footer-wordmark: gradient
- knowns-hero: gradient
- knowns-testimonials: gradient
- knowns-onboarding-checklist: glow
- knowns-announcement-pill: glow
- knowns-site-footer: gradient
- knowns-site-header: glow, glass
- knowns-call-overlay: gradient
- knowns-card-input: glow
- knowns-chat-composer: gradient, glow
- knowns-clarify-choice: glow
- knowns-context-window: gradient
- knowns-countdown: glow
- knowns-emoji-picker: glow, canvas colours
- knowns-filter-chips: glow
- knowns-ghost-text: gradient
- knowns-heading-mark: gradient
- knowns-hold-button: glow
- knowns-tool-beam: glow
- knowns-issue-chip: glow
- knowns-now-playing: gradient
- knowns-password-strength: gradient
- knowns-pill-picker: glow
- knowns-pixel-wave: canvas colours
- knowns-save-state: glow
- knowns-secret-field: gradient
- knowns-shimmer-text: gradient, glow
- knowns-thinking-state: gradient, glow
- knowns-trace-waterfall: gradient

## Excluded

- imitates a named product's terminal (its look, header mark and character art): trade dress, not ours to ship (14): agent-cli-antigravity, agent-cli-antigravity-session, agent-cli-claude, agent-cli-claude-session, agent-cli-codex, agent-cli-codex-session, agent-cli-grok, agent-cli-grok-session, agent-cli-hermes, agent-cli-hermes-session, agent-cli-opencode, agent-cli-opencode-session, agent-cli-pi, agent-cli-pi-session
- bundles the eight terminal looks, seven of them named after other products (Claude, Codex, Grok…) (1): agent-cli
- soft drifting colour fields: a decorative gradient (house style forbids it) (1): aurora
- a lit gradient floor with a glow: decorative gradient (house style forbids it) (1): gradient-floor
- built around handing a prompt to named third-party AI products, with their names and marks (1): open-in-ai
- not listed in the free tier of Knowns' index (llms.txt): left out (2): template-saas-landing, template-waitlist-landing
- a wiring file over blocks imported on their own, with no demo data of its own (4): flow-approve-a-tool-call, flow-book-a-meeting, flow-cancel-an-idle-subscription, flow-sign-up-and-set-up
- AI provider logos orbiting a hub: without the trademarks (not MIT) it is a ring of identical bots (1): model-orbit
- a marquee of AI provider logos: without the trademarks (not MIT) only names drift, nothing worth keeping (1): model-reel
- needs @dnd-kit (four packages the site does not carry); Dahomey's data table already reorders (1): sortable
- decorative flowing gradient (house style forbids it) (1): gradient-text

