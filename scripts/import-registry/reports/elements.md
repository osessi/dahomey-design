# Elements import

Source: https://www.tryelements.dev (https://raw.githubusercontent.com/crafter-station/elements/cb4d5283443a3b565893821257c886a0b6b6553b/public/r/registry.json). Licence: MIT, Copyright (c) 2025 Crafter Station.

| | count |
| --- | --- |
| items in the source registry | 359 |
| imported | 27 |
| flagged for review | 2 |
| excluded | 332 |

## Categories

- Interfaces d’IA: 13
- Outils de développement: 9
- Chargements: 5

## Notes

- Read from the repository https://github.com/crafter-station/elements at commit cb4d5283443a3b565893821257c886a0b6b6553b: public/r/<name>.json and each item's documentation example.
- Brand logos (14 collections, ~230 items), service integrations (Clerk, Polar, UploadThing, Upstash, GitHub) and Claude Code hooks are excluded.

## Flagged for review

Effects the house style forbids, kept as the source draws them until reviewed.

- elements-loader-glitch-text: gradient
- elements-loader-morphing-blob: gradient

## Excluded

- logo de marque (227): ably-logo, agentic-coding, agentmail-logo, ai-services, algolia-logo, amp-logo, anthropic-logo, antigravity-logo, apple-logo, astro-logo, auth0-logo, aws-all, aws-amplify, aws-analytics, aws-api-gateway, aws-appsync, aws-athena, aws-bedrock, aws-cloudformation, aws-cloudfront, aws-cloudwatch, aws-codebuild, aws-codecommit, aws-codedeploy, aws-codepipeline, aws-cognito, aws-compute, aws-database, aws-devtools, aws-dynamodb, aws-ec2, aws-ecs, aws-eks, aws-elastic-beanstalk, aws-eventbridge, aws-fargate, aws-glue, aws-iam, aws-kinesis, aws-kms, aws-lambda, aws-logo, aws-messaging, aws-ml, aws-monitoring, aws-networking, aws-rds, aws-redshift, aws-route53, aws-s3, aws-sagemaker, aws-secrets-manager, aws-security, aws-serverless, aws-sns, aws-sqs, aws-step-functions, aws-storage, aws-vpc, axiom-logo, bash-logo, beincrypto-logo, better-auth-logo, biome-logo, braintrust-logo, browser-use-logo, browserbase-logo, bun-logo, bytedance-logo, cerebras-logo, claude-code-logo, claude-logo, clerk-logo, cline-logo, cloud-infrastructure, cloudflare-logo, cloudinary-logo, codex-logo, cohere-logo, composio-logo, continue-logo, convex-logo, cplusplus-logo, crafter-station-logo, css-logo, cursor-logo, datadog-logo, daytona-logo, deepl-logo, deepseek-logo, developer-tools, dify-logo, discord-logo, docker-logo, drizzle-logo, e2b-logo, elevenlabs-logo, exa-logo, expo-logo, fal-logo, figma-logo, fireworks-logo, flyio-logo, gemini-logo, ghostty-logo, github-copilot-logo, github-logo, gitlab-logo, go-logo, google-logo, goose-logo, grafana-logo, grok-logo, groq-logo, html-logo, hugging-face-logo, hyperbrowser-logo, inngest-logo, instagram-logo, java-logo, javascript-logo, json-logo, kapso-logo, kebo-logo, kilo-code-logo, kimi-logo, kite-logo, kotlin-logo, langchain-logo, langfuse-logo, launchdarkly-logo, linear-logo, linkedin-logo, logos, lovable-logo, luma-logo, meilisearch-logo, mem0-logo, meta-logo, microsoft-logo, mistral-logo, modal-logo, mongodb-logo, moonshot-ai-logo, n8n-logo, neon-logo, nextjs-logo, nodejs-logo, notion-logo, npm-logo, nvidia-logo, obsidian-logo, ollama-logo, openai-logo, opencode-logo, openhands-logo, package-managers, pagerduty-logo, payload-logo, perplexity-logo, pika-logo, planetscale-logo, pnpm-logo, polar-logo, postgresql-logo, posthog-logo, prisma-logo, programming-languages, python-logo, qwen-logo, railway-logo, raycast-logo, react-logo, redis-logo, render-logo, replicate-logo, replit-logo, resend-logo, roo-code-logo, ruby-logo, runway-logo, rust-logo, sambanova-logo, sanity-logo, sentry-logo, sixtyfour-logo, slack-logo, snowflake-logo, social-media, spotify-logo, spring-boot-logo, sql-logo, stability-logo, storybook-logo, stripe-logo, stytch-logo, suno-logo, supabase-logo, svelte-logo, swift-logo, tailwindcss-logo, tech-giants, terraform-logo, threads-logo, tinte-logo, together-logo, trae-logo, trigger-logo, turso-logo, twilio-logo, twitch-logo, twitter-logo, typescript-logo, uploadthing-logo, upstash-logo, v0-logo, vapi-logo, vercel-logo, vite-logo, vuejs-logo, windsurf-logo, workos-logo, xai-logo, xata-logo, yarn-logo, zed-logo, zep-logo
- nouvelles dépendances atropos et qrcode (1): ai-badge
- duplicate: artefacts générés (assistant-ui, devl) (1): artifact
- duplicate: raisonnement en étapes (assistant-ui, knowns) (1): chain-of-thought
- duplicate: conversations complètes d’assistant-ui (1): chat
- duplicate: zones de consigne (assistant-ui, vipui, uai) (1): chat-input
- lié à un service de marque (clerk) (6): clerk-oauth-buttons, clerk-org-switcher, clerk-sign-in, clerk-sign-up, clerk-user-button, clerk-waitlist
- duplicate: validations humaines (devl, uai) (1): confirmation
- qualité : l’aperçu reste vide (l’arbre ne se rend pas avec sa démo) (1): conversation-tree
- crochet sans rendu (génération d’avatars par un service d’IA, export d’images de badge) (2): generate-badge, use-ai-avatar
- lié à un service de marque (github) (7): github-activity-calendar, github-contributions, github-languages, github-profile-card, github-repo-card, github-star-button, github-stars
- crochet de configuration pour un agent de code (fichier de réglages, sans rendu), plusieurs liés à des marques (Discord, Slack, Telegram, macOS) (12): hook-auto-format, hook-cat-sounds, hook-context-monitor, hook-guard-branch, hook-guard-destructive, hook-guard-secrets, hook-notify-discord, hook-notify-macos, hook-notify-slack, hook-notify-sound, hook-notify-telegram, hook-session-summary
- duplicate: atomloader (matrices de points) (1): loader-dot-matrix
- duplicate: barres de signal (atomloader, kavynui) (1): loader-signal-bars
- noms et logos d’éditeurs et de modèles d’IA au cœur de l’élément (3): message-bubble, model-info, model-selector
- duplicate: listes de messages (assistant-ui, avara) (1): messages
- adaptateurs de stockage liés à des services (Upstash, Supabase, Vercel KV, Redis) (1): page-comments
- nouvelles dépendances react-pdf, pdfjs-dist, pdf-lib (2): pdf-utils, pdf-viewer
- duplicate: plans d’agent (knowns, devl) (1): plan
- lié à un service de marque (polar) (5): polar-license-key, polar-pricing-card, polar-revenue-card, polar-sponsor-grid, polar-subscription-badge
- duplicate: raisonnement repliable (assistant-ui, knowns) (1): reasoning
- duplicate: actions de message (knowns, devl/message-actions) ; ne compile pas avec le Tooltip de Dahomey (1): response-actions
- duplicate: sons d’interface déjà présents (beUI : 49 sons, soundcn) (24): sfx-all, sfx-boom, sfx-cinematic, sfx-click, sfx-drone, sfx-error, sfx-glitch, sfx-keyboard, sfx-magic-reveal, sfx-notification, sfx-pop, sfx-reverse-whoosh, sfx-riser, sfx-shutter, sfx-success, sfx-swoosh, sfx-transitions, sfx-ui, sfx-whoosh, sfx-whoosh-alt1, sfx-whoosh-alt2, sound-engine, sound-types, use-sound
- duplicate: sources et citations (assistant-ui, devl) (1): sources
- duplicate: texte qui s’écrit en flux (assistant-ui) (1): streaming-text
- duplicate: suggestions de relance (assistant-ui, knowns) (1): suggested-actions
- duplicate: listes de tâches d’agent (devl, knowns, uai) (1): task-list
- duplicate: curseurs de valeur (f-curseurs, plus de 20 éléments) ; importe le slider shadcn absent (1): temperature-slider
- duplicate: beui/text-shimmer (1): text-shimmer
- duplicate: sélecteurs de thème de Dahomey (et nouvelle dépendance next-themes) (6): theme-switcher-button, theme-switcher-classic, theme-switcher-dropdown, theme-switcher-multi-button, theme-switcher-switch, theme-switcher-toggle
- duplicate: indicateurs de réflexion (affectui/thinking-loader, vipui) (1): thinking-indicator
- éditeur de thème lié au SDK d’IA d’un éditeur (@ai-sdk/openai) et à de nouvelles dépendances (1): tinte-editor
- propre à un éditeur d’IA : modèles et tarifs d’OpenAI codés en dur (gpt-4, gpt-4o…) (2): token-counter, token-viewer
- duplicate: appels d’outils (devl/tool-receipt, knowns, uai) (1): tool-call
- duplicate: machines à écrire (cojeev, glint) (1): typewriter
- lié à un service de marque (uploadthing) (7): uploadthing-avatar, uploadthing-button, uploadthing-dropzone, uploadthing-file-card, uploadthing-image-grid, uploadthing-paste, uploadthing-progress
- lié à un service de marque (upstash) (5): upstash-cache-badge, upstash-counter, upstash-leaderboard, upstash-queue-card, upstash-ratelimit

## Notes per item

- elements-loader-glitch-text: demo does not compile, left out
- elements-loader-helix: demo does not compile, left out
- elements-loader-morphing-blob: demo does not compile, left out
- elements-loader-terminal-decode: demo does not compile, left out

