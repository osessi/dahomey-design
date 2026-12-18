# assistant-ui import

Source: https://www.assistant-ui.com (https://github.com/assistant-ui/assistant-ui/tree/9c1f18ef46dd31200307dfaac090fd49c676d176/packages/ui/src/components/react/assistant-ui/elements). Licence: MIT, Copyright (c) 2026 AgentbaseAI Inc..

| | count |
| --- | --- |
| items in the source registry | 141 |
| imported | 53 |
| flagged for review | 0 |
| excluded | 88 |

## Categories

- Raisonnement: 2
- Messages: 9
- Appels d'outils: 9
- Recherche et sources: 5
- Réponses structurées: 7
- Agents: 6
- Zone de saisie: 6
- Voix: 1
- Fil de discussion: 8

## Notes

- Read at commit 9c1f18ef46dd31200307dfaac090fd49c676d176 of https://github.com/assistant-ui/assistant-ui: each element of packages/ui/src/components/react/assistant-ui/elements/ with the files it imports, and its demo (apps/docs/components/demo/elements/<slug>.tsx), the scene the site's Elements page plays.
- The demos are scripted (timed phases and word-by-word streaming from apps/docs/components/demo/hooks/use-demo.ts): every preview runs offline and calls no API, no runtime and no cloud service.
- @assistant-ui/react is not added: every element taken here is runtime-free; the runtime-bound « AUI connected » elements are left out (see the report).

## Flagged for review

None.


## Excluded

- duplicate: Dahomey's loaders (AtomLoader, Glint) already cover a waiting dot matrix (1): loading-state
- duplicate: Dahomey's own Thinking indicator, Knowns « État de réflexion d'agent » (1): thinking-indicator
- duplicate: Dahomey's Streaming text, Helpmarq streaming pieces (1): streaming-text
- duplicate: three typing dots exist in Dahomey's chat thread and Helpmarq (1): typing-indicator
- duplicate: vip/ui « Raisonnement repliable », SmoothUI reasoning, Glint reasoning trace (1): reasoning-panel
- duplicate: beUI and Knowns message bubbles (1): message-pair
- duplicate: karaUI « Versions d'une réponse », devl « Conversation à branches » (1): message-branches
- duplicate: Knowns « Actions sous un message » (1): message-actions
- duplicate: BJORK « Avis sur une réponse » (1): feedback-dialog
- duplicate: day separators of Dahomey's chat inbox and the messaging blocks (1): day-separator
- duplicate: file attachments of Hairline file upload and the composers (1): message-attachment
- duplicate: tool calls of Hairline, Knowns, SmoothUI and vip/ui (1): tool-call
- duplicate: Helpmarq « Tool Call Board », devl « Reçus des appels d'outils » (1): tool-group
- duplicate: Hairline file diff, Helpmarq inline diff (1): code-diff
- duplicate: Glint and Hairline file trees (1): file-tree
- duplicate: Hairline citation, Helpmarq inline citation card (1): inline-citation
- duplicate: Knowns « Réponse IA avec sources », 0nlyType source (1): sources
- duplicate: beUI and SmoothUI image generation (1): image-generation
- duplicate: Helpmarq retrieval sieve, BJORK « Inspecteur de recherche documentaire » (1): retrieval-chunks
- duplicate: devl « Mémoire de l'assistant », Helpmarq memory ledger (1): memory-chips
- duplicate: Dahomey tables and the imported table blocks (1): data-table
- duplicate: Dahomey Odometer and Animated number (1): number-ticker
- duplicate: Dahomey charts and the imported chart libraries (1): chart
- duplicate: audio and video players of the imported libraries (1): media-player
- duplicate: BJORK spec sheet (1): spec-sheet
- duplicate: Dahomey and imported timelines (1): timeline
- duplicate: Knowns « Plan d'agent coché en direct », Hairline plan (1): agent-plan
- duplicate: Knowns « Flotte d'agents » and « Couloirs d'agents » (1): subagent-list
- duplicate: beUI « Activité d'agent », Knowns agent monitor (1): agent-status
- duplicate: Hairline approval card, Knowns approval prompt, SmoothUI approval (1): approval-card
- duplicate: Hairline clarifying question, Knowns « Question de clarification » (1): option-list
- duplicate: karaUI and BJORK artifact panels, SmoothUI artifact (1): artifact-card
- duplicate: beUI « Plan de tâches d'agent » (1): todo-list
- duplicate: Dahomey's own Agent card (1): agent-card
- duplicate: Knowns « Relais entre agents » (1): agent-handoff
- duplicate: devl « Liste des agents en arrière-plan » (1): background-inbox
- duplicate: Knowns « Trace en cascade » (1): trace-waterfall
- duplicate: BJORK « Suivi des dépenses d'IA » (1): cost-meter
- duplicate: Dahomey AI composer, Knowns agent composer, SmoothUI prompt input (1): composer
- duplicate: Hairline model picker, Dahomey agent picker (1): composer-models
- duplicate: Dahomey voice input, Watermelon voice transcribe (1): composer-voice
- duplicate: beUI and SmoothUI context meters (1): composer-context
- duplicate: devl « Budget de contexte en jetons », Knowns context window (1): context-breakdown
- duplicate: Dahomey command palette (1): command-palette
- duplicate: Hairline model picker (1): model-picker
- duplicate: BJORK « Suggestions de consignes », SmoothUI suggestions (1): suggestions
- duplicate: Knowns call overlay, Dahomey orb voice (1): voice-conversation
- duplicate: Dahomey chat thread and the full chat blocks (avara, beUI, devl, BJORK) (1): chat-panel
- duplicate: devl « Accueil d'un assistant d'IA » (1): empty-state
- duplicate: devl connection lost (1): connection-state
- duplicate: Knowns « Liste de conversations » (1): thread-list
- duplicate: Avara « Minicarte de conversation » (1): conversation-map
- needs leaflet and loads real map tiles from a tile server (1): geo-map
- needs the heat-graph package; Dahomey's heat calendars cover it (1): activity-graph
- needs the assistant-ui runtime (@assistant-ui/react, through tool-fallback.aui) (1): run-activity
- needs shadcn dialog and button from the source's own UI kit (1): image-gallery
- « AUI connected »: needs the assistant-ui runtime @assistant-ui/react (which also pulls its cloud client); its runtime-free twin is used where one exists (24): thread, assistant-modal, assistant-sidebar, thread-list-aui, threadlist-sidebar, orb, reasoning-aui, message-timing-aui, conversation-map-aui, context-display, mcp-config, attachment, follow-up-suggestions, tool-fallback, tool-group-aui, quote, sources-aui, image, file, model-selector, composer-trigger-popover, directive-text, task-card-aui, agent-status-aui
- renderer: needs @assistant-ui/react-markdown and the runtime (1): markdown-text
- renderer: needs react-syntax-highlighter and @assistant-ui/react-markdown (1): syntax-highlighter
- renderer: needs react-shiki and the runtime (1): shiki-highlighter
- renderer: needs beautiful-mermaid (1): mermaid-diagram
- renderer and its 22 templates: need @assistant-ui/generative-ui (1): generative-ui
- primitive: Dahomey tooltip and button cover it (1): tooltip-icon-button
- primitive: brand marks of AI providers (trademarks) (1): model-logos
- primitive: needs the heat-graph package; Dahomey heat calendars cover it (1): heat-graph

