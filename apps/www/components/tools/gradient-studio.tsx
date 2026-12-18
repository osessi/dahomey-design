"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Dices, Download, FileJson, ImageUp, Plus, Trash2, Upload } from "lucide-react";
import { useLocale } from "next-intl";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { DegradeDemo } from "@/components/lumieres/degrade-demos";
import { DEGRADE_ITEMS } from "@/lib/lumieres/items-degrades";
import { SCALES, oklchToHex } from "@/lib/colors/scales";
import { installCommand } from "@/lib/site/install";
import { downloadGradientJson, downloadGradientPng } from "@/lib/tools/gradient-export";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Switch } from "@/registry/dahomey/ui/switch";
import {
  extractPalette,
  gradientColors,
  gradientCss,
  gradientDeclaration,
  gradientFromColors,
  gradientJsx,
  gradientTailwind,
  harmonious,
  HARMONY_RULES,
  isHex,
  MAX_COLORS,
  meshLayout,
  MIN_COLORS,
  mixOklab,
  normalizeGradient,
  parseGradientJson,
  type Gradient,
  type GradientKind,
  type HarmonyRule,
} from "@/registry/dahomey/ui/lumieres/gradient-core";
import { GradientGallery } from "@/registry/dahomey/ui/lumieres/gradient-gallery";
import { GRADIENT_PRESETS, THEME_PALETTES, getPreset, presetCss, type GradientPreset, type ThemePaletteId } from "@/registry/dahomey/ui/lumieres/gradient-presets";
import { MeshGradient } from "@/registry/dahomey/ui/lumieres/mesh-gradient";

type Locale = "fr" | "en";
type Mesh = { speed: number; noiseScale: number; distortion: number; grain: number; animate: boolean; seed: number };
type Preview = "frame" | "text";
type CodeTab = "css" | "tailwind" | "jsx";

const T = {
  fr: {
    eyebrow: "Outils",
    title: "Studio de dégradés",
    lead: (n: number) =>
      `Compose un dégradé linéaire, radial, conique ou maillé : arrêts de couleur, angle, tirage harmonieux, couleurs d'un thème, d'une échelle ou d'une image. Copie-le en CSS, en classes Tailwind ou en JSX, exporte-le en PNG ou en JSON. Plus bas, ${n} dégradés prêts et les composants à installer.`,
    kinds: { linear: "Linéaire", radial: "Radial", conic: "Conique", mesh: "Maillage" } as Record<GradientKind, string>,
    kindLabel: "Type de dégradé",
    preview: { frame: "Plein cadre", text: "Sur texte" } as Record<Preview, string>,
    previewLabel: "Aperçu",
    sample: "Lumière",
    sampleLabel: "Texte de l'aperçu",
    stops: "Arrêts de couleur",
    points: "Points du maillage",
    stop: (i: number) => `Arrêt ${i + 1}`,
    point: (i: number) => `Point ${i + 1}`,
    position: "Position",
    color: "Couleur",
    hex: "Code hexadécimal",
    add: "Ajouter une couleur",
    remove: "Retirer cette couleur",
    trackHelp: "Clique sur la piste pour ajouter un arrêt ; flèches pour déplacer, Suppr pour retirer.",
    meshHelp: "Fais glisser les points sur l'aperçu, ou sélectionne-en un et déplace-le aux flèches.",
    geometry: "Forme",
    angle: "Angle",
    shape: "Forme du radial",
    shapes: { ellipse: "Ellipse", circle: "Cercle" },
    centerX: "Centre horizontal",
    centerY: "Centre vertical",
    center: "Centre",
    motion: "Mouvement et matière",
    animate: "Animé",
    speed: "Vitesse",
    noise: "Échelle du bruit",
    distortion: "Distorsion",
    grain: "Grain",
    reseed: "Redistribuer les points",
    random: "Aléatoire harmonieux",
    rule: "Règle de teinte",
    rules: { analogous: "Analogue", complementary: "Complémentaire", triadic: "Triade", split: "Fendue", monochrome: "Ton sur ton" } as Record<HarmonyRule, string>,
    count: "Couleurs",
    dark: "Version sombre",
    roll: "Tirer au sort",
    palette: "Depuis une palette",
    themes: "Thèmes Dahomey (clair, ou sombre si la version sombre est cochée)",
    scales: "Échelles de couleur",
    scalePick: "Choisir une échelle",
    image: "Depuis une image",
    imageHelp: "L'image reste sur ton appareil : ses couleurs sont lues ici, rien n'est envoyé.",
    name: "Nom",
    export: "Exporter",
    tabs: { css: "CSS", tailwind: "Tailwind", jsx: "JSX" } as Record<CodeTab, string>,
    codeLabel: "Format du code",
    copy: "Copier",
    png: "PNG",
    json: "JSON",
    importJson: "Importer",
    install: "Installer",
    installLead: (item: string) => `Le composant ${item}, ou les jetons et la boîte à outils :`,
    library: "Bibliothèque",
    libraryLead: (n: number) => `${n} dégradés calculés en OKLCH, dont une série par thème Dahomey. Clique une vignette pour l'ouvrir dans l'éditeur, ou copie-la directement.`,
    components: "Composants",
    componentsLead: "Tout ce qui se pose dans une page : maillage animé, fonds de section, héros, texte, bordure, bouton, badge et grain.",
    reset: "Réinitialiser",
    announce: {
      png: "PNG téléchargé",
      pngFail: "Échec du PNG",
      json: "JSON téléchargé",
      imported: (n: string) => `« ${n} » importé`,
      importFail: "Ce fichier n'est pas un dégradé valide",
      image: "Couleurs de l'image appliquées",
      imageFail: "Image illisible",
      rolled: "Nouvelles couleurs",
      picked: (n: string) => `« ${n} » ouvert dans l'éditeur`,
    },
    untitled: "Mon dégradé",
    degrees: "degrés",
  },
  en: {
    eyebrow: "Tools",
    title: "Gradient studio",
    lead: (n: number) =>
      `Compose a linear, radial, conic or mesh gradient: colour stops, angle, harmonious random colours, colours from a theme, a scale or an image. Copy it as CSS, Tailwind classes or JSX, export it as PNG or JSON. Further down, ${n} ready gradients and the components to install.`,
    kinds: { linear: "Linear", radial: "Radial", conic: "Conic", mesh: "Mesh" } as Record<GradientKind, string>,
    kindLabel: "Gradient type",
    preview: { frame: "Full frame", text: "On text" } as Record<Preview, string>,
    previewLabel: "Preview",
    sample: "Light",
    sampleLabel: "Preview text",
    stops: "Colour stops",
    points: "Mesh points",
    stop: (i: number) => `Stop ${i + 1}`,
    point: (i: number) => `Point ${i + 1}`,
    position: "Position",
    color: "Colour",
    hex: "Hex code",
    add: "Add a colour",
    remove: "Remove this colour",
    trackHelp: "Click the track to add a stop; arrows to move it, Delete to remove it.",
    meshHelp: "Drag the points on the preview, or select one and move it with the arrow keys.",
    geometry: "Shape",
    angle: "Angle",
    shape: "Radial shape",
    shapes: { ellipse: "Ellipse", circle: "Circle" },
    centerX: "Horizontal centre",
    centerY: "Vertical centre",
    center: "Centre",
    motion: "Motion and texture",
    animate: "Animated",
    speed: "Speed",
    noise: "Noise scale",
    distortion: "Distortion",
    grain: "Grain",
    reseed: "Spread the points again",
    random: "Harmonious random",
    rule: "Hue rule",
    rules: { analogous: "Analogous", complementary: "Complementary", triadic: "Triadic", split: "Split", monochrome: "Monochrome" } as Record<HarmonyRule, string>,
    count: "Colours",
    dark: "Dark version",
    roll: "Roll",
    palette: "From a palette",
    themes: "Dahomey themes (light, or dark when the dark version is on)",
    scales: "Colour scales",
    scalePick: "Pick a scale",
    image: "From an image",
    imageHelp: "The image stays on your device: its colours are read here, nothing is sent.",
    name: "Name",
    export: "Export",
    tabs: { css: "CSS", tailwind: "Tailwind", jsx: "JSX" } as Record<CodeTab, string>,
    codeLabel: "Code format",
    copy: "Copy",
    png: "PNG",
    json: "JSON",
    importJson: "Import",
    install: "Install",
    installLead: (item: string) => `The ${item} component, or the tokens and the toolkit:`,
    library: "Library",
    libraryLead: (n: number) => `${n} gradients computed in OKLCH, with a series for each Dahomey theme. Click a swatch to open it in the editor, or copy it straight away.`,
    components: "Components",
    componentsLead: "Everything that goes into a page: animated mesh, section backgrounds, hero, text, border, button, badge and grain.",
    reset: "Reset",
    announce: {
      png: "PNG downloaded",
      pngFail: "PNG failed",
      json: "JSON downloaded",
      imported: (n: string) => `“${n}” imported`,
      importFail: "This file is not a valid gradient",
      image: "Image colours applied",
      imageFail: "Unreadable image",
      rolled: "New colours",
      picked: (n: string) => `“${n}” opened in the editor`,
    },
    untitled: "My gradient",
    degrees: "degrees",
  },
};

const START = getPreset("laterite-nuit") ?? GRADIENT_PRESETS[0];
const DEFAULT_MESH: Mesh = { speed: 0.12, noiseScale: 0.8, distortion: 0.4, grain: 0.12, animate: true, seed: 1 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pct = (v: number) => Math.round(clamp(v, 0, 100) * 10) / 10;

/** The same colours as another kind of gradient; the centre and angle are kept where they mean something. */
function convert(g: Gradient, kind: GradientKind, seed: number): Gradient {
  let colors = gradientColors(g);
  // A conic ring closes on its first colour; drop the repeat when leaving it.
  if (g.kind === "conic" && colors.length > 2 && colors[0] === colors[colors.length - 1]) colors = colors.slice(0, -1);
  // A mesh repeats its ground colour; a line of stops needs it once.
  const unique = colors.filter((c, i) => colors.indexOf(c) === i);
  if (unique.length >= 2) colors = unique;
  const next = gradientFromColors(colors, kind, { angle: g.kind === "linear" ? g.angle : 135, seed });
  return normalizeGradient({ ...next, center: g.center, shape: g.shape, angle: kind === "conic" ? (g.kind === "conic" ? g.angle : 0) : next.angle });
}

/** A mesh as the MeshGradient call that draws it. */
function meshCode(g: Gradient, m: Mesh): string {
  const colors = g.points.map((p) => `"${p.color}"`).join(", ");
  const points = g.points.map((p) => `{ x: ${p.x}, y: ${p.y} }`).join(", ");
  return `import { MeshGradient } from "@/components/dahomey/lumieres/mesh-gradient"

<MeshGradient
  className="absolute inset-0"
  colors={[${colors}]}
  points={[${points}]}
  speed={${m.speed}}
  noiseScale={${m.noiseScale}}
  distortion={${m.distortion}}
  grain={${m.grain}}
  seed={${m.seed}}${m.animate ? "" : "\n  animate={false}"}
/>`;
}

/** The colours of a colour scale, light to dark, for a gradient. */
const scaleColors = (slug: string) => {
  const s = SCALES.find((x) => x.slug === slug);
  return s ? [2, 5, 8, 10].map((i) => oklchToHex(s.light[i])) : [];
};

export function GradientStudio() {
  const locale: Locale = useLocale() === "en" ? "en" : "fr";
  const t = T[locale];
  const [g, setG] = useState<Gradient>(START.gradient);
  const [name, setName] = useState(START.name[locale]);
  const [picked, setPicked] = useState<string | undefined>(START.slug);
  const [sel, setSel] = useState(0);
  const [mesh, setMesh] = useState<Mesh>(DEFAULT_MESH);
  const [preview, setPreview] = useState<Preview>("frame");
  const [sample, setSample] = useState(t.sample);
  const [tab, setTab] = useState<CodeTab>("css");
  const [rule, setRule] = useState<HarmonyRule>("analogous");
  const [count, setCount] = useState(3);
  const [dark, setDark] = useState(false);
  const [roll, setRoll] = useState(17);
  const [status, setStatus] = useState("");
  const timer = useRef<number>(undefined);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const announce = (text: string) => {
    setStatus("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(text), 50);
  };

  /** Every edit goes through here: the gradient is no longer the preset it came from. */
  const edit = useCallback((next: Gradient | ((prev: Gradient) => Gradient)) => {
    setG((prev) => normalizeGradient(typeof next === "function" ? next(prev) : next));
    setPicked(undefined);
  }, []);

  const colors = gradientColors(g);
  const isMesh = g.kind === "mesh";
  const css = gradientCss(g);
  const selected = clamp(sel, 0, colors.length - 1);

  const setColor = (i: number, color: string) =>
    edit((prev) =>
      prev.kind === "mesh" ? { ...prev, points: prev.points.map((p, j) => (j === i ? { ...p, color } : p)) } : { ...prev, stops: prev.stops.map((s, j) => (j === i ? { ...s, color } : s)) },
    );

  const addColor = (at?: number) => {
    if (colors.length >= MAX_COLORS) return;
    if (isMesh) {
      const spot = meshLayout(colors.length + 1, mesh.seed + colors.length)[colors.length];
      const color = mixOklab(colors[selected], colors[(selected + 1) % colors.length], 0.5);
      edit((prev) => ({ ...prev, points: [...prev.points, { color, ...spot }] }));
      setSel(colors.length);
      return;
    }
    // Between the selected stop and the next, or where the track was clicked.
    const stops = g.stops;
    const pos = at ?? (selected < stops.length - 1 ? (stops[selected].at + stops[selected + 1].at) / 2 : Math.max(0, stops[selected].at - 10));
    const after = stops.findIndex((s) => s.at > pos);
    const before = after <= 0 ? stops.length - 1 : after - 1;
    const a = stops[Math.max(0, before)];
    const b = stops[after < 0 ? stops.length - 1 : after];
    const span = b.at - a.at;
    const color = isHex(a.color) && isHex(b.color) ? mixOklab(a.color, b.color, span > 0 ? (pos - a.at) / span : 0.5) : a.color;
    const next = [...stops, { color, at: pct(pos) }].sort((x, y) => x.at - y.at);
    edit({ ...g, stops: next });
    setSel(next.findIndex((s) => s.at === pct(pos) && s.color === color));
  };

  const removeColor = (i: number) => {
    if (colors.length <= MIN_COLORS) return;
    edit((prev) => (prev.kind === "mesh" ? { ...prev, points: prev.points.filter((_, j) => j !== i) } : { ...prev, stops: prev.stops.filter((_, j) => j !== i) }));
    setSel(Math.max(0, i - 1));
  };

  const moveStop = (i: number, at: number) => {
    // Keep the selection on the stop being moved while the list re-sorts.
    const stop = g.stops[i];
    const next = g.stops.map((s, j) => (j === i ? { ...s, at: pct(at) } : s)).sort((a, b) => a.at - b.at);
    edit({ ...g, stops: next });
    setSel(next.findIndex((s) => s.color === stop.color && s.at === pct(at)));
  };

  // Mesh points may sit outside the frame (their colour then enters from the edge).
  const out = (v: number) => Math.round(clamp(v, -30, 130) * 10) / 10;
  const movePoint = (i: number, x: number, y: number) => edit((prev) => ({ ...prev, points: prev.points.map((p, j) => (j === i ? { ...p, x: out(x), y: out(y) } : p)) }));

  const applyColors = (list: string[], label?: string) => {
    if (!list.length) return;
    edit(gradientFromColors(list, g.kind, { angle: g.kind === "linear" ? g.angle : 135, seed: mesh.seed }));
    setSel(0);
    if (label) setName(label);
  };

  const pick = (p: GradientPreset) => {
    setG(p.gradient);
    setPicked(p.slug);
    setName(p.name[locale]);
    setSel(0);
    announce(t.announce.picked(p.name[locale]));
    stageRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  };

  const rollColors = () => {
    const seed = roll + 1;
    setRoll(seed);
    applyColors(harmonious(rule, count, seed * 7919, { dark }));
    announce(t.announce.rolled);
  };

  const code = tab === "css" ? gradientDeclaration(g) : tab === "tailwind" ? gradientTailwind(g) : isMesh ? meshCode(g, mesh) : gradientJsx(g);
  const item = isMesh ? "mesh-gradient" : "gradient-presets";

  const imageInput = useRef<HTMLInputElement>(null);
  const jsonInput = useRef<HTMLInputElement>(null);

  const readImage = async (file: File) => {
    try {
      const bitmap = await createImageBitmap(file);
      const w = 160;
      const h = Math.max(1, Math.round((bitmap.height / bitmap.width) * w));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("canvas");
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close();
      const palette = extractPalette(ctx.getImageData(0, 0, w, h).data, clamp(count, 3, 6));
      applyColors(palette, file.name.replace(/\.[a-z0-9]+$/i, ""));
      announce(t.announce.image);
    } catch {
      announce(t.announce.imageFail);
    }
  };

  const readJson = async (file: File) => {
    const parsed = parseGradientJson(await file.text());
    if (!parsed.ok) return announce(t.announce.importFail);
    setG(parsed.gradient);
    setPicked(undefined);
    setSel(0);
    if (parsed.name) setName(parsed.name);
    announce(t.announce.imported(parsed.name ?? t.untitled));
  };

  const textStyle: CSSProperties = { background: css, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };

  return (
    <div className="px-1 pt-6 pb-20 sm:px-3.5 xl:px-0 xl:pt-7">
      <div className="mx-auto w-full max-w-[1280px]">
        <header className="mb-6 max-w-[720px]">
          <p className="text-xs font-medium tracking-[0.05em] text-(--faint) uppercase">{t.eyebrow}</p>
          <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-[-0.03em]">{t.title}</h1>
          <p className="mt-1.5 text-muted-foreground">{t.lead(GRADIENT_PRESETS.length)}</p>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
          {/* ------------------------------------------------ stage, stops, export */}
          <section aria-label={t.previewLabel} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
            <div ref={stageRef} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-1 sm:aspect-[16/10]" data-testid="gradient-stage">
              {preview === "frame" ? (
                isMesh ? (
                  <MeshGradient
                    className="absolute inset-0"
                    colors={colors}
                    points={g.points.map(({ x, y }) => ({ x, y }))}
                    speed={mesh.speed}
                    noiseScale={mesh.noiseScale}
                    distortion={mesh.distortion}
                    grain={mesh.grain}
                    seed={mesh.seed}
                    animate={mesh.animate}
                  />
                ) : (
                  <div aria-hidden className="absolute inset-0" style={{ background: css }} data-testid="gradient-paint" />
                )
              ) : (
                <div className="absolute inset-0 grid place-items-center p-6">
                  <p aria-hidden className="max-w-full text-center text-[clamp(3rem,13vw,9.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] break-words" style={textStyle}>
                    {sample || t.sample}
                  </p>
                </div>
              )}
              {preview === "frame" && isMesh && (
                <MeshHandles points={g.points} selected={selected} onSelect={setSel} onMove={movePoint} label={t.point} stage={stageRef} />
              )}
              {preview === "frame" && (g.kind === "radial" || g.kind === "conic") && (
                <CenterHandle x={g.center.x} y={g.center.y} label={t.center} stage={stageRef} onMove={(x, y) => edit((prev) => ({ ...prev, center: { x: pct(x), y: pct(y) } }))} />
              )}
              <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
                <span className="rounded-md bg-background/75 px-2 py-1 text-xs font-medium text-foreground backdrop-blur-[2px]">{name || t.untitled}</span>
              </div>
              <span className="pointer-events-none absolute right-3 bottom-3 rounded-md bg-background/75 px-2 py-1 font-mono text-[11px] text-muted-foreground">
                {t.kinds[g.kind].toLowerCase()}
                {g.kind === "linear" || g.kind === "conic" ? ` · ${Math.round(g.angle)}°` : ""} · {colors.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented label={t.previewLabel} options={(["frame", "text"] as Preview[]).map((value) => ({ value, label: t.preview[value] }))} value={preview} onChange={setPreview} radio />
              {preview === "text" && (
                <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted-foreground sm:max-w-[280px]">
                  <span className="shrink-0">{t.sampleLabel}</span>
                  <input value={sample} maxLength={40} onChange={(e) => setSample(e.target.value)} className="h-8 min-w-0 flex-1 rounded-md bg-surface-2 px-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </label>
              )}
            </div>

            {/* Colour editor */}
            <Panel title={isMesh ? t.points : t.stops} aside={`${colors.length} / ${MAX_COLORS}`}>
              {!isMesh && <StopTrack g={g} selected={selected} onSelect={setSel} onMove={moveStop} onAdd={addColor} onRemove={removeColor} label={t.stop} help={t.trackHelp} />}
              {isMesh && <p className="text-xs text-muted-foreground">{t.meshHelp}</p>}
              <ul className="flex flex-wrap gap-1.5" aria-label={isMesh ? t.points : t.stops}>
                {colors.map((c, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      aria-pressed={i === selected}
                      aria-label={`${isMesh ? t.point(i) : t.stop(i)} · ${c}`}
                      onClick={() => setSel(i)}
                      className="flex h-8 items-center gap-2 rounded-md bg-surface-2 pr-2.5 pl-1.5 font-mono text-[11px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:text-foreground motion-reduce:transition-none"
                    >
                      <span className="size-5 rounded-[5px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: c }} />
                      {c}
                    </button>
                  </li>
                ))}
                <li>
                  <Button variant="soft" size="sm" className="h-8 text-xs" onClick={() => addColor()} disabled={colors.length >= MAX_COLORS}>
                    <Plus aria-hidden /> {t.add}
                  </Button>
                </li>
              </ul>
              <ColorRow
                key={`${g.kind}-${selected}`}
                color={colors[selected]}
                onColor={(c) => setColor(selected, c)}
                position={isMesh ? undefined : g.stops[selected]?.at}
                onPosition={(v) => moveStop(selected, v)}
                point={isMesh ? g.points[selected] : undefined}
                onPoint={(x, y) => movePoint(selected, x, y)}
                onRemove={colors.length > MIN_COLORS ? () => removeColor(selected) : undefined}
                t={t}
              />
            </Panel>

            {/* Export */}
            <Panel title={t.export}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Segmented label={t.codeLabel} options={(["css", "tailwind", "jsx"] as CodeTab[]).map((value) => ({ value, label: t.tabs[value] }))} value={tab} onChange={setTab} radio mono />
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="soft"
                    size="sm"
                    className="text-xs"
                    onClick={() =>
                      downloadGradientPng(g, { speed: mesh.speed, noiseScale: mesh.noiseScale, distortion: mesh.distortion, grain: mesh.grain, seed: mesh.seed }, name || t.untitled).then(
                        (ok) => announce(ok ? t.announce.png : t.announce.pngFail),
                        () => announce(t.announce.pngFail),
                      )
                    }
                  >
                    <Download aria-hidden /> {t.png}
                  </Button>
                  <Button variant="soft" size="sm" className="text-xs" onClick={() => (downloadGradientJson(g, name || t.untitled), announce(t.announce.json))}>
                    <FileJson aria-hidden /> {t.json}
                  </Button>
                  <Button variant="soft" size="sm" className="text-xs" onClick={() => jsonInput.current?.click()}>
                    <Upload aria-hidden /> {t.importJson}
                  </Button>
                  <input
                    ref={jsonInput}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void readJson(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              </div>
              <div className="relative">
                <pre
                  tabIndex={0}
                  aria-label={t.tabs[tab]}
                  className="max-h-[220px] overflow-auto rounded-lg bg-surface-2 p-3.5 pr-24 font-mono text-[11.5px] leading-relaxed break-all whitespace-pre-wrap text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  data-testid="gradient-code"
                >
                  {code}
                </pre>
                <div className="absolute top-2 right-2">
                  <CopyButton text={code} label={`${t.copy} ${t.tabs[tab]}`} caption={t.copy} />
                </div>
              </div>
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
                <p className="text-xs text-muted-foreground">{t.installLead(item)}</p>
                <CommandRow command={installCommand("pnpm", item)} label={t.install} />
              </div>
            </Panel>
            <p className="sr-only" aria-live="polite">
              {status}
            </p>
          </section>

          {/* ------------------------------------------------ controls */}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 lg:sticky lg:top-4">
            <Panel title={t.kindLabel}>
              <Segmented
                label={t.kindLabel}
                options={(["linear", "radial", "conic", "mesh"] as GradientKind[]).map((value) => ({ value, label: t.kinds[value] }))}
                value={g.kind}
                onChange={(kind) => {
                  if (kind === g.kind) return;
                  edit(convert(g, kind, mesh.seed));
                  setSel(0);
                }}
                radio
                className="w-full"
              />
              <label className="grid gap-1 text-xs text-muted-foreground">
                {t.name}
                <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="h-9 rounded-md bg-surface-2 px-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              </label>
            </Panel>

            {!isMesh && (
              <Panel title={t.geometry}>
                {(g.kind === "linear" || g.kind === "conic") && <AngleDial value={g.angle} onChange={(angle) => edit((prev) => ({ ...prev, angle }))} label={t.angle} unit={t.degrees} />}
                {g.kind === "radial" && (
                  <Segmented
                    label={t.shape}
                    options={(["ellipse", "circle"] as const).map((value) => ({ value, label: t.shapes[value] }))}
                    value={g.shape}
                    onChange={(shape) => edit((prev) => ({ ...prev, shape }))}
                    radio
                    className="w-full"
                  />
                )}
                {g.kind !== "linear" && (
                  <>
                    <Range label={t.centerX} value={g.center.x} min={0} max={100} unit=" %" onChange={(x) => edit((prev) => ({ ...prev, center: { ...prev.center, x } }))} />
                    <Range label={t.centerY} value={g.center.y} min={0} max={100} unit=" %" onChange={(y) => edit((prev) => ({ ...prev, center: { ...prev.center, y } }))} />
                  </>
                )}
              </Panel>
            )}

            {isMesh && (
              <Panel title={t.motion}>
                <Toggle label={t.animate} checked={mesh.animate} onChange={(animate) => setMesh((m) => ({ ...m, animate }))} />
                <Range label={t.speed} value={mesh.speed} min={0} max={1.5} step={0.05} onChange={(speed) => setMesh((m) => ({ ...m, speed }))} disabled={!mesh.animate} />
                <Range label={t.noise} value={mesh.noiseScale} min={0.2} max={4} step={0.05} onChange={(noiseScale) => setMesh((m) => ({ ...m, noiseScale }))} />
                <Range label={t.distortion} value={mesh.distortion} min={0} max={1} step={0.01} onChange={(distortion) => setMesh((m) => ({ ...m, distortion }))} />
                <Range label={t.grain} value={mesh.grain} min={0} max={1} step={0.01} onChange={(grain) => setMesh((m) => ({ ...m, grain }))} />
                <Button
                  variant="soft"
                  size="sm"
                  className="w-fit text-xs"
                  onClick={() => {
                    const seed = mesh.seed + 1;
                    setMesh((m) => ({ ...m, seed }));
                    const spots = meshLayout(colors.length, seed);
                    edit((prev) => ({ ...prev, points: prev.points.map((p, i) => ({ ...p, ...spots[i] })) }));
                  }}
                >
                  <Dices aria-hidden /> {t.reseed}
                </Button>
              </Panel>
            )}

            <Panel title={t.random}>
              <RuleSelect value={rule} onChange={setRule} t={t} />
              <Range label={t.count} value={count} min={2} max={8} step={1} onChange={setCount} />
              <div className="flex items-center justify-between gap-3">
                <Toggle label={t.dark} checked={dark} onChange={setDark} />
                <Button size="sm" className="text-xs" onClick={rollColors}>
                  <Dices aria-hidden /> {t.roll}
                </Button>
              </div>
            </Panel>

            <Panel title={t.palette}>
              <p className="text-xs text-muted-foreground">{t.themes}</p>
              <ul className="grid grid-cols-5 gap-1.5">
                {(Object.keys(THEME_PALETTES) as ThemePaletteId[]).map((id) => {
                  const p = THEME_PALETTES[id];
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => {
                          const preset = getPreset(dark ? `theme-${id}` : `theme-${id}-jour`);
                          if (!preset) return;
                          edit(g.kind === "mesh" ? preset.gradient : gradientFromColors(gradientColors(preset.gradient).slice(-3), g.kind, { angle: g.kind === "linear" ? g.angle : 135 }));
                          setName(preset.name[locale]);
                          setSel(0);
                        }}
                        aria-label={p.label[locale]}
                        title={p.label[locale]}
                        className="block h-9 w-full overflow-hidden rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        style={{ background: presetCss(dark ? `theme-${id}` : `theme-${id}-jour`) }}
                      />
                    </li>
                  );
                })}
              </ul>
              <ScaleSelect onPick={(slug, label) => applyColors(scaleColors(slug), label)} t={t} />
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
                <Button variant="soft" size="sm" className="w-fit text-xs" onClick={() => imageInput.current?.click()}>
                  <ImageUp aria-hidden /> {t.image}
                </Button>
                <input
                  ref={imageInput}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void readImage(f);
                    e.target.value = "";
                  }}
                />
                <p className="text-[11px] text-muted-foreground">{t.imageHelp}</p>
              </div>
            </Panel>

            <Button
              variant="soft"
              size="sm"
              className="w-fit"
              onClick={() => {
                pick(START);
                setMesh(DEFAULT_MESH);
              }}
            >
              {t.reset}
            </Button>
          </div>
        </div>

        {/* ------------------------------------------------ library */}
        <section aria-labelledby="bibliotheque" className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-4">
          <div className="max-w-[720px]">
            <h2 id="bibliotheque" className="text-[24px] font-semibold tracking-[-0.025em]">
              {t.library}
            </h2>
            <p className="mt-1 text-muted-foreground">{t.libraryLead(GRADIENT_PRESETS.length)}</p>
          </div>
          <GradientGallery locale={locale} onPick={pick} selected={picked} />
        </section>

        {/* ------------------------------------------------ components */}
        <section aria-labelledby="composants" className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-4">
          <div className="max-w-[720px]">
            <h2 id="composants" className="text-[24px] font-semibold tracking-[-0.025em]">
              {t.components}
            </h2>
            <p className="mt-1 text-muted-foreground">{t.componentsLead}</p>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
            {DEGRADE_ITEMS.map((item) => (
              <article key={item.slug} id={item.slug} aria-labelledby={`${item.slug}-titre`} className="grid min-w-0 scroll-mt-20 grid-cols-[minmax(0,1fr)] gap-3" data-testid="degrade-item">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-[680px]">
                    <h3 id={`${item.slug}-titre`} className="text-lg font-semibold tracking-[-0.02em]">
                      {locale === "en" ? item.titleEn : item.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{locale === "en" ? item.leadEn : item.lead}</p>
                  </div>
                  <CommandRow command={installCommand("pnpm", item.slug)} label={`${t.install} ${item.slug}`} className="w-full sm:w-[360px]" />
                </div>
                <div className="min-w-0 rounded-2xl bg-[var(--panel,var(--surface-1))] p-3 sm:p-4">
                  <LazyMount>
                    <DegradeDemo slug={item.slug} />
                  </LazyMount>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ parts */

function Panel({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-xl bg-surface-1 p-3.5" aria-label={title}>
      <h2 className="flex items-center justify-between text-[13px] font-semibold">
        {title}
        {aside && <span className="font-mono text-[11px] font-normal text-muted-foreground">{aside}</span>}
      </h2>
      {children}
    </section>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} />
    </div>
  );
}

function Range({ label, value, min, max, step = 1, unit = "", disabled, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; disabled?: boolean; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1", disabled && "opacity-50")}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-mono text-[11px] text-foreground">
          {Number.isInteger(step) ? Math.round(value) : value.toFixed(2)}
          {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
    </div>
  );
}

function CommandRow({ command, label, className }: { command: string; label: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3", className)}>
      <code className="min-w-0 flex-1 truncate font-mono text-xs">{command}</code>
      <CopyButton text={command} label={label} compact />
    </div>
  );
}

function RuleSelect({ value, onChange, t }: { value: HarmonyRule; onChange: (v: HarmonyRule) => void; t: (typeof T)["fr"] }) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {t.rule}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as HarmonyRule)} className="h-9 rounded-md bg-surface-2 px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {HARMONY_RULES.map((r) => (
          <option key={r} value={r}>
            {t.rules[r]}
          </option>
        ))}
      </select>
    </div>
  );
}

function ScaleSelect({ onPick, t }: { onPick: (slug: string, label: string) => void; t: (typeof T)["fr"] }) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {t.scales}
      </label>
      <select
        id={id}
        value=""
        onChange={(e) => {
          const s = SCALES.find((x) => x.slug === e.target.value);
          if (s) onPick(s.slug, s.name);
        }}
        className="h-9 rounded-md bg-surface-2 px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="" disabled>
          {t.scalePick}
        </option>
        {SCALES.map((s) => (
          <option key={s.slug} value={s.slug}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}

/** The selected colour: picker, hex field, position (stops) or place (mesh), remove. */
function ColorRow({
  color,
  onColor,
  position,
  onPosition,
  point,
  onPoint,
  onRemove,
  t,
}: {
  color: string;
  onColor: (c: string) => void;
  position?: number;
  onPosition: (v: number) => void;
  point?: { x: number; y: number };
  onPoint: (x: number, y: number) => void;
  onRemove?: () => void;
  t: (typeof T)["fr"];
}) {
  // What is typed, until it is a colour; it follows the colour when the colour changes elsewhere.
  const [typed, setTyped] = useState({ for: color, text: color });
  const draft = typed.for === color ? typed.text : color;
  const hex = isHex(color) ? (color.length === 4 ? `#${color.slice(1).replace(/./g, (c) => c + c)}` : color) : "#808080";
  const id = useId();
  return (
    <div className="grid gap-3 rounded-lg bg-surface-2 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end">
      <div className="flex items-end gap-2">
        <label className="relative grid size-10 cursor-pointer place-items-center overflow-hidden rounded-lg shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] focus-within:ring-2 focus-within:ring-ring" style={{ background: hex }}>
          <span className="sr-only">{t.color}</span>
          <input type="color" value={hex} onChange={(e) => onColor(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
        <div className="grid gap-1">
          <label htmlFor={id} className="text-[11px] text-muted-foreground">
            {t.hex}
          </label>
          <input
            id={id}
            value={draft}
            spellCheck={false}
            onChange={(e) => {
              const v = e.target.value.trim();
              const next = isHex(v) ? (v.startsWith("#") ? v.toLowerCase() : `#${v.toLowerCase()}`) : null;
              setTyped({ for: next ?? color, text: e.target.value });
              if (next) onColor(next);
            }}
            onBlur={() => setTyped({ for: color, text: color })}
            className="h-9 w-[104px] rounded-md bg-background px-2.5 font-mono text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>
      <div className="grid gap-2">
        {position !== undefined && <Range label={t.position} value={position} min={0} max={100} unit=" %" onChange={onPosition} />}
        {point && (
          <div className="grid grid-cols-2 gap-3">
            <Range label="x" value={point.x} min={-30} max={130} unit=" %" onChange={(x) => onPoint(x, point.y)} />
            <Range label="y" value={point.y} min={-30} max={130} unit=" %" onChange={(y) => onPoint(point.x, y)} />
          </div>
        )}
      </div>
      {onRemove && (
        <Button variant="soft" size="sm" className="w-fit text-xs" onClick={onRemove}>
          <Trash2 aria-hidden /> {t.remove}
        </Button>
      )}
    </div>
  );
}

/** The stops on a track: drag them, click the track to add one, arrows and Delete on the keyboard. */
function StopTrack({
  g,
  selected,
  onSelect,
  onMove,
  onAdd,
  onRemove,
  label,
  help,
}: {
  g: Gradient;
  selected: number;
  onSelect: (i: number) => void;
  onMove: (i: number, at: number) => void;
  onAdd: (at: number) => void;
  onRemove: (i: number) => void;
  label: (i: number) => string;
  help: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef<number | null>(null);
  const moved = useRef(false);
  const helpId = useId();
  const at = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / r.width) * 100, 0, 100);
  };
  const strip = gradientCss({ ...g, kind: "linear", angle: 90 });
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.shiftKey ? 5 : 1;
    const s = g.stops[i];
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") onMove(i, s.at - step);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") onMove(i, s.at + step);
    else if (e.key === "Home") onMove(i, 0);
    else if (e.key === "End") onMove(i, 100);
    else if (e.key === "Delete" || e.key === "Backspace") onRemove(i);
    else return;
    e.preventDefault();
  };
  // Keep focus on the moved stop after the list re-sorts.
  useEffect(() => {
    if (!track.current?.contains(document.activeElement)) return;
    track.current.querySelector<HTMLButtonElement>(`[data-stop="${selected}"]`)?.focus();
  }, [selected]);
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
      <div
        ref={track}
        className="relative h-11 cursor-copy rounded-lg shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]"
        style={{ background: strip }}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          onAdd(at(e.clientX));
        }}
      >
        {g.stops.map((s, i) => (
          <button
            key={i}
            type="button"
            data-stop={i}
            role="slider"
            aria-label={label(i)}
            aria-describedby={helpId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={s.at}
            aria-valuetext={`${s.at} %, ${s.color}`}
            onFocus={() => onSelect(i)}
            onKeyDown={(e) => onKey(e, i)}
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              dragging.current = i;
              moved.current = false;
              onSelect(i);
              (e.currentTarget as HTMLElement).focus();
            }}
            onPointerMove={(e) => {
              if (dragging.current === null) return;
              moved.current = true;
              onMove(selected, at(e.clientX));
            }}
            onPointerUp={() => (dragging.current = null)}
            className={cn(
              "absolute top-1/2 h-[54px] w-4 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-[6px] outline-none active:cursor-grabbing",
              "shadow-[0_0_0_2px_var(--background),0_1px_3px_rgb(0_0_0/0.35)] focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--ring)]",
              i === selected && "z-10 shadow-[0_0_0_2px_var(--foreground),0_1px_4px_rgb(0_0_0/0.4)]",
            )}
            style={{ left: `${s.at}%`, background: s.color }}
          />
        ))}
      </div>
      <p id={helpId} className="text-[11px] text-muted-foreground">
        {help}
      </p>
    </div>
  );
}

/** Drag a point on the stage; arrows move the focused one (Shift: 5 %). */
function useStageDrag(stage: React.RefObject<HTMLDivElement | null>, onMove: (x: number, y: number) => void) {
  const active = useRef(false);
  const toPct = (e: PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100] as const;
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
      active.current = true;
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (!active.current) return;
      const [x, y] = toPct(e);
      onMove(x, y);
    },
    onPointerUp: () => {
      active.current = false;
    },
  };
}

function arrowMove(e: KeyboardEvent, x: number, y: number, onMove: (x: number, y: number) => void, lo = 0, hi = 100) {
  const step = e.shiftKey ? 5 : 1;
  const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  const m = d[e.key];
  if (!m) return;
  e.preventDefault();
  onMove(clamp(x + m[0], lo, hi), clamp(y + m[1], lo, hi));
}

function Handle({ x, y, color, active, label, stage, onMove, onFocus, outside = false }: { x: number; y: number; color?: string; active?: boolean; label: string; stage: React.RefObject<HTMLDivElement | null>; onMove: (x: number, y: number) => void; onFocus?: () => void; outside?: boolean }) {
  const drag = useStageDrag(stage, onMove);
  // A point outside the frame is shown on its edge, with a dashed ring.
  const off = x < 0 || x > 100 || y < 0 || y > 100;
  return (
    <button
      type="button"
      aria-label={`${label}, x ${Math.round(x)} %, y ${Math.round(y)} %`}
      onFocus={onFocus}
      onKeyDown={(e) => arrowMove(e, x, y, onMove, outside ? -30 : 0, outside ? 130 : 100)}
      {...drag}
      className={cn(
        "absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full outline-none transition-[box-shadow] active:cursor-grabbing motion-reduce:transition-none",
        "shadow-[0_0_0_2px_rgb(255_255_255/0.95),0_2px_8px_rgb(0_0_0/0.35)] focus-visible:shadow-[0_0_0_2px_rgb(255_255_255),0_0_0_5px_var(--ring)]",
        active && "size-7 shadow-[0_0_0_3px_rgb(255_255_255),0_2px_10px_rgb(0_0_0/0.4)]",
        off && "outline-2 outline-offset-2 outline-white/80 outline-dashed",
      )}
      style={{ left: `${clamp(x, 3, 97)}%`, top: `${clamp(y, 4, 96)}%`, background: color ?? "transparent" }}
    >
      {!color && <span aria-hidden className="absolute inset-[7px] rounded-full bg-white" />}
    </button>
  );
}

function MeshHandles({ points, selected, onSelect, onMove, label, stage }: { points: { color: string; x: number; y: number }[]; selected: number; onSelect: (i: number) => void; onMove: (i: number, x: number, y: number) => void; label: (i: number) => string; stage: React.RefObject<HTMLDivElement | null> }) {
  return (
    <>
      {points.map((p, i) => (
        <Handle key={i} x={p.x} y={p.y} color={p.color} active={i === selected} label={label(i)} stage={stage} outside onFocus={() => onSelect(i)} onMove={(x, y) => onMove(i, x, y)} />
      ))}
    </>
  );
}

function CenterHandle({ x, y, label, stage, onMove }: { x: number; y: number; label: string; stage: React.RefObject<HTMLDivElement | null>; onMove: (x: number, y: number) => void }) {
  return <Handle x={x} y={y} label={label} stage={stage} onMove={onMove} />;
}

/** A round dial for an angle: drag around it, or arrows (Shift: 15°), Home and End. */
function AngleDial({ value, onChange, label, unit }: { value: number; onChange: (v: number) => void; label: string; unit: string }) {
  const dial = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const fromPointer = (e: PointerEvent) => {
    const r = dial.current!.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
    const deg = Math.round((a + 360) % 360);
    onChange(e.shiftKey ? Math.round(deg / 15) * 15 % 360 : deg);
  };
  const id = useId();
  return (
    <div className="flex items-center gap-4">
      <div
        ref={dial}
        role="slider"
        tabIndex={0}
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={Math.round(value)}
        aria-valuetext={`${Math.round(value)} ${unit}`}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 15 : 1;
          const map: Record<string, number> = { ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step, Home: 0, End: 359 };
          const next = map[e.key];
          if (next === undefined) return;
          e.preventDefault();
          onChange(((Math.round(next) % 360) + 360) % 360);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          active.current = true;
          fromPointer(e);
        }}
        onPointerMove={(e) => active.current && fromPointer(e)}
        onPointerUp={() => (active.current = false)}
        className="relative size-[72px] shrink-0 cursor-grab touch-none rounded-full bg-surface-2 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <span key={a} aria-hidden className="absolute top-1/2 left-1/2 h-[30px] w-px origin-bottom -translate-x-1/2 -translate-y-full" style={{ transform: `translate(-50%, -100%) rotate(${a}deg)` }}>
            <span className="block h-1 w-px bg-muted-foreground/50" />
          </span>
        ))}
        <span aria-hidden className="absolute top-1/2 left-1/2 h-[26px] w-[2px] origin-bottom rounded-full bg-foreground" style={{ transform: `translate(-50%, -100%) rotate(${value}deg)` }} />
        <span aria-hidden className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
      </div>
      <div className="grid gap-0.5">
        <span id={id} className="text-xs text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-lg tabular-nums">{Math.round(value)}°</span>
      </div>
    </div>
  );
}

/** Mounts its children once they come near the viewport (WebGL demos stay off until then). */
function LazyMount({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn(!on && "min-h-[240px]")}>
      {on && children}
    </div>
  );
}

