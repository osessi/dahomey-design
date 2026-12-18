// Hand fixes to AI Canvas items, kept across re-imports (search → replace, after the theme mapping).
// Sample content: no real companies, brands, people or products; neutral French names instead.
export default {
  files: {
    // Real AI companies and their logos → fictitious studios, each with a lucide glyph.
    "ai-job-cards.tsx": [
      [/function ClaudeLogo\(\)[\s\S]*?\nfunction BrandLogo\(\{ logo, isDark \}: \{ logo: LogoKey; isDark: boolean \}\) \{[\s\S]*?\n\}\n/, `const STUDIO_ICONS = { claude: Sparkles, perplexity: Compass, gemini: Hexagon, openai: Sparkles, vercel: Hexagon, mistral: Compass } as const

function BrandLogo({ logo }: { logo: LogoKey; isDark: boolean }) {
  const Glyph = STUDIO_ICONS[logo]
  return <Glyph size={22} strokeWidth={1.75} aria-hidden="true" />
}
`],
      [/^(import [^\n]*\n)/m, '$1import { Compass, Hexagon, Sparkles } from "lucide-react"\n'],
      ["company: 'Anthropic'", "company: 'Atlantique Fret'"],
      ["company: 'Perplexity'", "company: 'Studio Lagune'"],
      ["company: 'Google'", "company: 'Sahel Systèmes'"],
      // Job titles that name AI products or labs become ordinary roles.
      ["title: 'Prompt Engineer',        role: 'AI Research'", "title: 'Data Analyst',           role: 'Logistics'  "],
      ["title: 'AI Safety Researcher',   role: 'Safety & Alignment'", "title: 'Quality Lead',           role: 'Operations'        "],
      ["title: 'Interpretability Lead',  role: 'Research'", "title: 'Route Planner',          role: 'Planning'"],
      ["title: 'Generative AI Lead',     role: 'AI Platform'", "title: 'Product Designer',       role: 'Design'     "],
      ["title: 'ML Engineer',            role: 'Infrastructure'", "title: 'Motion Designer',        role: 'Studio'        "],
      ["title: 'Search AI Researcher',   role: 'Research'", "title: 'Brand Designer',         role: 'Identity'"],
      ["title: 'LLM Platform Engineer',  role: 'Engineering'", "title: 'Platform Engineer',      role: 'Engineering'"],
      ["title: 'AI Research Scientist',  role: 'Research'", "title: 'Data Scientist',         role: 'Research'"],
      ["title: 'Multimodal AI Lead',     role: 'DeepMind'", "title: 'Field Lead',             role: 'Operations'"],
    ],
    "glass-ai-compose.tsx": [
      ["label: 'Claude',", "label: 'Rapide',"],
      ["label: 'ChatGPT',", "label: 'Précis',"],
      ["label: 'Perplexity',", "label: 'Recherche',"],
      ["label: 'Gemini',", "label: 'Créatif',"],
    ],
    // Its default mark is AI Canvas's logo: lucide's hexagon (24-unit geometry) stands in, in the palette's tones.
    "magnetic-logo-cluster.tsx": [
      [/function DefaultMark\(\{ palette, uid \}: \{ palette: Palette; uid: string \}\) \{[\s\S]*?\n\}\n/, `function DefaultMark({ palette, uid }: { palette: Palette; uid: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='none' aria-hidden='true'>
      <path
        d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'
        fill={\`url(#\${uid}-\${palette.id})\`}
        stroke={palette.dark}
        strokeWidth={1.5}
        strokeLinejoin='round'
      />
    </svg>
  )
}
`],
    ],
    "glass-tags.tsx": [
      ["label: 'React',", "label: 'Web',  "],
      ["label: 'Figma',", "label: 'Maquettes',"],
    ],
    "glass-notification.tsx": [
      ["'Alex sent you a photo'", "'Koffi sent you a photo'"],
      ["'Sarah liked your post'", "'Aïcha liked your post'"],
      ["'New login from MacBook Pro'", "'New login from a new laptop'"],
    ],
    "label-cards.tsx": [["sub1: 'React & Next.js',", "sub1: 'Sites & web apps',"]],
    "glass-user-menu.tsx": [
      ["name: 'Jennifer Rivera'", "name: 'Aïcha Bello'"],
      ["email: 'jennifer@studio.io'", "email: 'aicha@atelier.example'"],
    ],
    "peel-corner-reveal.tsx": [["WIFI:S:SlowBrew_4G;T:WPA;P:BREW_ME_BABY!;;", "WIFI:S:Cafe_Ouidah;T:WPA;P:akwaba-2026;;"]],
    "traveldeck.tsx": [
      ["title: 'Maafushi',   sub: 'Crystal waters',", "title: 'Ganvié',     sub: 'Village on the lake',"],
      ["country: 'Maldives'", "country: 'Bénin'"],
      ["country: 'Switzerland'", "country: 'Bénin'"],
      ["country: 'Indonesia'", "country: 'Bénin'"],
      ["title: 'Swiss Alps', sub: 'Powder & peaks',", "title: 'Cotonou',    sub: 'Sea and sand',"],
      ["title: 'Bali',       sub: 'Sun-soaked shores',", "title: 'Ouidah',     sub: 'Painted walls',"],
    ],
    "voice-chat-pill.tsx": [
      [/name: 'David', /, "name: 'Koffi',  "],
      [/name: 'Kira',  /, "name: 'Aïcha', "],
      [/name: 'Marina',/, "name: 'Mariam',"],
      [/name: 'Razvan',/, "name: 'Sènan', "],
      [/name: 'Ana',   /, "name: 'Awa',   "],
      [/name: 'Daniel',/, "name: 'Yao',   "],
      [/name: 'Afshin',/, "name: 'Kodjo', "],
      [/name: 'Lina',  /, "name: 'Fifamè',"],
    ],
    "interactive-card-stack.tsx": [
      ["title: 'Scarlet macaw'", "title: 'Abomey, bougainvillier'"],
      ["title: 'Toco toucan'", "title: 'Cotonou, fleurs'"],
      ["title: 'Blue and gold macaw'", "title: 'Cotonou, la plage'"],
      ["title: 'Green-headed tanager'", "title: 'Ganvié, le lac'"],
      ["title: 'Northern mockingbird'", "title: 'Ganvié, une maison'"],
    ],
    "tilted-coverflow.tsx": [
      ["caption: 'Alley Sentinel'", "caption: 'Ganvié, la mangrove'"],
      ["caption: 'Sticker Riot'", "caption: 'Ganvié, la pirogue'"],
      ["caption: 'Quiet Vandals'", "caption: 'Pirogue au repos'"],
      ["caption: 'Soft Beast'", "caption: 'Pirogue sur l\\u2019eau'"],
      ["caption: 'City Gaze'", "caption: 'Ganvié, le restaurant'"],
      ["caption: 'Loud Letters'", "caption: 'Bandes de kente'"],
      ["caption: 'Color Crash'", "caption: 'Métier à tisser'"],
    ],
    "scroll-wipe-gallery.tsx": [
      ["alt: 'Modern structure mirrored in still water'", "alt: 'Tata somba, maison fortifiée'"],
      ["alt: 'Concrete facade seen from below in hard grayscale light'", "alt: 'Le fort portugais de Ouidah'"],
      ["alt: 'Repeating white concrete balconies forming a dense pattern'", "alt: 'Une rue de la cité de Ouidah'"],
      ["alt: 'Monolithic gray concrete mass against an open sky'", "alt: 'La mosquée de Ouidah'"],
      ["alt: 'Sharp geometric underside of a concrete building'", "alt: 'Place Maro à Ouidah'"],
    ],
    "product-card-deck.tsx": [
      ["card.title || 'Urban Canvas'", "card.title || 'Fiche produit'"],
      ["title: 'Dreamer backpack'", "title: 'Casque audio'"],
      ["title: 'Creator graffiti tee'", "title: 'Ampoule'"],
      ["title: 'Dreamer high-tops'", "title: 'Calebasse'"],
      ["title: 'Denim jacket'", "title: 'Appareil photo'"],
    ],
    "cube-carousel.tsx": [
      [/\/\/ Photos by [^\n]*\n/, ""],
      [/const wide = [^\n]*\nconst square = [^\n]*\n/, "const wide = (src: string) => src\nconst square = (src: string) => src\n"],
      [/const P00 = '[^']*'\nconst P01 = '[^']*'\nconst P02 = '[^']*'\nconst P03 = '[^']*'\nconst P04 = '[^']*'\nconst P05 = '[^']*'/, "const P00 = '/demo-media/photos/ganvie-pirogue.webp'\nconst P01 = '/demo-media/photos/kente-metier.webp'\nconst P02 = '/demo-media/photos/ouidah-fresque.webp'\nconst P03 = '/demo-media/photos/cotonou-plage.webp'\nconst P04 = '/demo-media/photos/ganvie-mangrove.webp'\nconst P05 = '/demo-media/photos/kente-tafi.webp'"],
    ],
    // Forbidden effects the generic flattening cannot reach (computed values).
    "text-blur-reveal.tsx": [
      ['<div className="h-40 w-80 rounded-full bg-brand-2/20 blur-3xl" />', ""],
      [/'bg-gradient-to-r from-[\w/-]+ to-[\w/-]+ bg-clip-text text-4xl tracking-tight text-transparent'/, "'text-4xl tracking-tight text-[color-mix(in_srgb,var(--brand-2)_70%,white)]'"],
      [/bg-gradient-to-r from-[\w/-]+ to-[\w/-]+ px-5 py-2\.5 text-sm font-semibold text-white shadow-lg shadow-[\w/-]+/, "bg-brand-2 px-5 py-2.5 text-sm font-semibold text-white"],
    ],
    "neon-clock.tsx": [
      [/const GLOW_SVG = [^\n]*\n/, "const GLOW_SVG = 'none'\n"],
      [/const GLOW_TXT = [^\n]*\n/, "const GLOW_TXT = 'none'\n"],
    ],
    "halo-type.tsx": [
      // Layout size, not the on-screen box: in a scaled preview the box is smaller than the layout.
      ["const rect = el.getBoundingClientRect()\n      setSize(", "const rect = { width: el.offsetWidth, height: el.offsetHeight }\n      setSize("],[/const vignette = isDark\n[^\n]*\n[^\n]*\n/, "const vignette = 'none'\n"]],
    "flip-calendar.tsx": [
      ["0 40px 100px rgba(20,55,155,0.65), ", "0 40px 100px rgba(0,0,0,0.5), "],
      ["0 40px 100px rgba(40,100,220,0.32), ", "0 40px 100px rgba(0,0,0,0.14), "],
    ],
    "radial-cards.tsx": [["background: `linear-gradient(to bottom, ${metric.surface}, ${metric.gradientEnd})`,", "background: metric.surface,"]],
    "glitch-button.tsx": [["? `0 0 20px ${colors.glow}, inset 0 0 12px ${colors.glow}`", "? `inset 0 0 0 1px ${colors.glow}`"]],
    "emoji-burst.tsx": [["boxShadow:   `0 8px 32px ${currentSet.shadow}, 0 2px 8px rgba(0,0,0,0.3)`,", "boxShadow:   '0 2px 8px rgba(0,0,0,0.3)',"]],
    "charging-widget.tsx": [[' filter="url(#cw-bolt-glow)"', ""]],
    "curious-ai.tsx": [["boxShadow: `0 0 4px 0 ${palette.eye}, 0 0 14px 1px ${palette.eyeGlow}, 0 0 28px 4px ${palette.eyeGlow}`,", "boxShadow: 'none',"]],
    "blind-pull-toggle.tsx": [["background: `linear-gradient(to bottom, ${cordTop}, ${cordBottom})`,", "background: cordTop,"]],
    "mood-tracker.tsx": [["style={{ filter: 'blur(26px)' }}", "style={{ display: 'none' }}"]],

    // Physics only while the scene is on screen and motion is allowed (Dahomey: no runaway loops, reduced motion respected).
    "jar-of-emotions.tsx": [
      [/\nexport default function /, `
/** Reduced motion: the bodies settle at once (a fixed number of steps), nothing animates afterwards. */
function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
function settle(M: typeof import('matter-js'), engine: import('matter-js').Engine | null) {
  if (engine) for (let i = 0; i < 240; i++) M.Engine.update(engine, 1000 / 60)
}
\nexport default function `],
      ["    let alive = true\n", "    let alive = true\n    const reduced = prefersReducedMotion()\n    let onScreen = true\n    let running = false\n    let io: IntersectionObserver | null = null\n"],
      ["      setRenderTick((t) => (t + 1) & 0xffff)\n      rafId = requestAnimationFrame(tick)", "      setRenderTick((t) => (t + 1) & 0xffff)\n      rafId = onScreen ? requestAnimationFrame(tick) : 0"],
      ["      Matter.Runner.run(runner, engine)\n", "      if (!reduced) {\n        Matter.Runner.run(runner, engine)\n        running = true\n      }\n"],
      ["      rebuildStatics()\n      seedInterior(Matter)\n", "      rebuildStatics()\n      seedInterior(Matter)\n      if (reduced) settle(Matter, engine)\n"],
      ["      if (containerRef.current) ro.observe(containerRef.current)\n\n      rafId = requestAnimationFrame(tick)\n", "      if (containerRef.current) ro.observe(containerRef.current)\n\n      rafId = requestAnimationFrame(tick)\n      if (containerRef.current && typeof IntersectionObserver !== 'undefined') {\n        io = new IntersectionObserver(([entry]) => {\n          onScreen = entry.isIntersecting\n          if (onScreen && !rafId) rafId = requestAnimationFrame(tick)\n          if (reduced) return\n          if (onScreen && !running) {\n            Matter.Runner.run(runner, engine)\n            running = true\n          } else if (!onScreen && running) {\n            Matter.Runner.stop(runner)\n            running = false\n          }\n        })\n        io.observe(containerRef.current)\n      }\n"],
      ["      cancelAnimationFrame(rafId)\n      if (ro) ro.disconnect()\n", "      cancelAnimationFrame(rafId)\n      if (ro) ro.disconnect()\n      if (io) io.disconnect()\n"],
      [/(        Matter\.Composite\.add\(world, body\)\n)/g, "$1        if (prefersReducedMotion()) settle(Matter, engineRef.current)\n"],
      // Layout units, not screen pixels: inside a scaled preview the on-screen box is smaller than the layout.
      ["      const cRect = container.getBoundingClientRect()\n      const jRect = jarWrap.getBoundingClientRect()\n      jarBoxRef.current = {\n        x: jRect.left - cRect.left,\n        y: jRect.top - cRect.top,\n        w: jRect.width,\n        h: jRect.height,\n        scale: jRect.width / JAR_VIEW_W,", "      const cRect = container.getBoundingClientRect()\n      const jRect = jarWrap.getBoundingClientRect()\n      const k = cRect.width / (container.offsetWidth || cRect.width) || 1\n      jarBoxRef.current = {\n        x: (jRect.left - cRect.left) / k,\n        y: (jRect.top - cRect.top) / k,\n        w: jRect.width / k,\n        h: jRect.height / k,\n        scale: jRect.width / k / JAR_VIEW_W,"],
      ["      const cRect = container.getBoundingClientRect()\n      const bodies: Body[] = []", "      const cRect = container.getBoundingClientRect()\n      const k = cRect.width / (container.offsetWidth || cRect.width) || 1\n      const bodies: Body[] = []"],
      ["        const x = r.left - cRect.left + r.width / 2\n        const y = r.top - cRect.top + 4\n        const body = Matter.Bodies.rectangle(x, y, r.width, 8, {", "        const x = (r.left - cRect.left + r.width / 2) / k\n        const y = (r.top - cRect.top) / k + 4\n        const body = Matter.Bodies.rectangle(x, y, r.width / k, 8, {"],
      ["    const targetX = bRect.left - cRect.left + bRect.width / 2\n    const targetY = bRect.top - cRect.top + 4", "    const k = cRect.width / (container.offsetWidth || cRect.width) || 1\n    const targetX = (bRect.left - cRect.left + bRect.width / 2) / k\n    const targetY = (bRect.top - cRect.top) / k + 4"],
      ["darkColor: '#F5C046', lightColor: '#C47A00'", "darkColor: '#F59E6B', lightColor: '#B4541A'"],
    ],
    "sticker-wall.tsx": [
      [/\nexport default function /, `
/** Reduced motion: the bodies settle at once (a fixed number of steps), nothing animates afterwards. */
function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
function settle(M: typeof import('matter-js'), engine: import('matter-js').Engine | null) {
  if (engine) for (let i = 0; i < 240; i++) M.Engine.update(engine, 1000 / 60)
}
\nexport default function `],
      ["    let alive = true\n", "    let alive = true\n    const reduced = prefersReducedMotion()\n    let onScreen = true\n    let running = false\n    let io: IntersectionObserver | null = null\n"],
      ["      rafId = requestAnimationFrame(drawFrame)\n    }\n", "      rafId = onScreen ? requestAnimationFrame(drawFrame) : 0\n    }\n"],
      ["      Matter.Runner.run(runner, engine)\n", "      if (!reduced) {\n        Matter.Runner.run(runner, engine)\n        running = true\n      }\n"],
      ["      seed(Matter, sizeRef.current.w, sizeRef.current.h)\n", "      seed(Matter, sizeRef.current.w, sizeRef.current.h)\n      if (reduced) settle(Matter, engine)\n"],
      ["      ro.observe(container!)\n\n      rafId = requestAnimationFrame(drawFrame)\n", "      ro.observe(container!)\n\n      rafId = requestAnimationFrame(drawFrame)\n      if (typeof IntersectionObserver !== 'undefined') {\n        io = new IntersectionObserver(([entry]) => {\n          onScreen = entry.isIntersecting\n          if (onScreen && !rafId) rafId = requestAnimationFrame(drawFrame)\n          if (reduced || !runner || !engine) return\n          if (onScreen && !running) {\n            Matter.Runner.run(runner, engine)\n            running = true\n          } else if (!onScreen && running) {\n            Matter.Runner.stop(runner)\n            running = false\n          }\n        })\n        io.observe(container!)\n      }\n"],
      ["      cancelAnimationFrame(rafId)\n      if (ro) ro.disconnect()\n", "      cancelAnimationFrame(rafId)\n      if (ro) ro.disconnect()\n      if (io) io.disconnect()\n"],
      ["        const point = { x: touch.clientX - bounds.left, y: touch.clientY - bounds.top }", "        const k = bounds.width / (canvas!.offsetWidth || bounds.width) || 1\n        const point = { x: (touch.clientX - bounds.left) / k, y: (touch.clientY - bounds.top) / k }"],
      ["    Matter.Composite.add(world, body)\n    stickersRef.current.push(sticker)\n", "    Matter.Composite.add(world, body)\n    if (prefersReducedMotion()) settle(Matter, engineRef.current)\n    stickersRef.current.push(sticker)\n"],
    ],
    // Its placeholder gradient squares become Dahomey photographs.
    "polaroid-stack.tsx": [
      ["background: `linear-gradient(135deg, ${card.from}, ${card.to})`,", "background: `center / cover no-repeat url(${POLAROID_PHOTOS[card.id % POLAROID_PHOTOS.length]}), ${card.from}`,"],
      ["const CARDS: CardData[] = [", "const POLAROID_PHOTOS = ['/demo-media/photos/kente-motifs.webp', '/demo-media/photos/ganvie-pirogue.webp', '/demo-media/photos/cotonou-fleurs.webp', '/demo-media/photos/ouidah-fresque.webp', '/demo-media/photos/ganvie-lac.webp']\n\nconst CARDS: CardData[] = ["],
      ["label: 'Sunset',", "label: 'Kente',"],
      ["label: 'Ocean',", "label: 'Ganvié',"],
      ["label: 'Dream',", "label: 'Fleurs',"],
      ["label: 'Golden', from: '#F59E0B', to: '#FDE68A'", "label: 'Ouidah', from: '#C4521A', to: '#E8A37C'"],
      ["label: 'Mist',", "label: 'Le lac',"],
    ],
  },
};
