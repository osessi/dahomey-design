"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { cn } from "@/lib/utils";
import { STUDIO_ASPECTS, aspectRatio, customSize, exportName, exportSizes, pickVideoType, videoSize, type StudioAspect } from "@/lib/lumieres/studio";
import { installCommand } from "@/lib/site/install";
import { Button } from "@/registry/dahomey/ui/button";
import { LightRails, type LightRailsHandle } from "@/registry/dahomey/ui/lumieres/light-rails";
import {
  LIGHT_RAILS_MOTIONS,
  LIGHT_RAILS_RANGES,
  LIGHT_RAILS_SHAPES,
  createLightRailsRenderer,
  normalizeHex,
  normalizeSettings,
  renderLightRailsImage,
  settingsFromJSON,
  settingsToJSON,
  settingsToJsx,
  type LightRailsMotion,
  type LightRailsNumericKey,
  type LightRailsSettings,
  type LightRailsShape,
} from "@/registry/dahomey/ui/lumieres/light-rails-core";
import { LIGHT_RAILS_PRESETS, getLightRailsPreset } from "@/registry/dahomey/ui/lumieres/light-rails-presets";

type Lang = "fr" | "en";

const T = {
  fr: {
    kicker: "Outils",
    title: "Studio de lumière",
    lead: "Règle des rails de lumière : figure, mouvement, couleurs, grain, flou, lueur. Exporte une image PNG à la taille voulue, une vidéo WebM, les réglages en JSON, ou copie le JSX prêt à coller.",
    preview: "Aperçu",
    play: "Lire",
    pause: "Pause",
    fullscreen: "Plein cadre",
    exitFullscreen: "Quitter le plein cadre",
    frame: "Cadre",
    presets: "Préréglages",
    modified: "modifié",
    shape: "Figure",
    motion: "Mouvement",
    colors: "Couleurs",
    stop: (n: number) => `Couleur ${n}`,
    remove: (n: number) => `Retirer la couleur ${n}`,
    addColor: "Ajouter une couleur",
    reverse: "Inverser",
    background: "Fond",
    settings: "Réglages",
    randomSeed: "Nouvelle graine",
    reset: "Réinitialiser",
    exportTitle: "Exporter",
    png: "Image PNG",
    size: "Taille",
    custom: "Autre largeur",
    width: "Largeur en pixels",
    downloadPng: "Télécharger le PNG",
    video: "Vidéo WebM",
    duration: "Durée",
    quality: "Définition",
    record: "Enregistrer la vidéo",
    recording: (s: number) => `Enregistrement… ${s} s`,
    noVideo: "Ce navigateur ne sait pas enregistrer de vidéo WebM (MediaRecorder absent) : exporte un PNG ou utilise Chrome, Edge ou Firefox.",
    json: "Réglages JSON",
    downloadJson: "Télécharger le JSON",
    copyJson: "Copier le JSON",
    importFile: "Importer un fichier",
    paste: "Coller des réglages JSON",
    apply: "Appliquer",
    code: "Code",
    copyCode: "Copier le JSX",
    install: "Installer le composant",
    copied: "Copié",
    copyFail: "Copie impossible : le presse-papiers est refusé",
    pngDone: "PNG téléchargé",
    pngFail: "Échec du PNG : WebGL indisponible ou taille trop grande pour ce GPU",
    videoDone: "Vidéo téléchargée",
    videoFail: "Échec de l'enregistrement",
    jsonDone: "JSON téléchargé",
    imported: "Réglages importés",
    jsonSyntax: "Ce texte n'est pas du JSON valide",
    jsonShape: "Ce JSON ne contient pas de réglages de lumière",
    reducedNote: "Ton système demande moins d'animations : l'aperçu montre une image fixe. « Lire » lance quand même l'animation.",
    shapes: { fan: "Éventail", spiral: "Spirale", cosmos: "Cosmos", horizon: "Horizon", rays: "Rayons", beams: "Faisceaux", waves: "Ondes" } satisfies Record<LightRailsShape, string>,
    motions: { trails: "Traînées", flow: "Continu", pulse: "Pulsation", still: "Arrêt" } satisfies Record<LightRailsMotion, string>,
    ranges: {
      rails: "Nombre de rails",
      thickness: "Épaisseur",
      speed: "Vitesse",
      grain: "Grain",
      blur: "Flou",
      glow: "Lueur",
      intensity: "Intensité",
      angle: "Angle",
      spread: "Ouverture",
      x: "Décalage horizontal",
      y: "Décalage vertical",
      seed: "Graine",
    } satisfies Record<LightRailsNumericKey, string>,
  },
  en: {
    kicker: "Tools",
    title: "Light studio",
    lead: "Tune light rails: figure, motion, colours, grain, blur, glow. Export a PNG at the size you need, a WebM video, the settings as JSON, or copy the JSX ready to paste.",
    preview: "Preview",
    play: "Play",
    pause: "Pause",
    fullscreen: "Full frame",
    exitFullscreen: "Leave full frame",
    frame: "Frame",
    presets: "Presets",
    modified: "modified",
    shape: "Figure",
    motion: "Motion",
    colors: "Colours",
    stop: (n: number) => `Colour ${n}`,
    remove: (n: number) => `Remove colour ${n}`,
    addColor: "Add a colour",
    reverse: "Reverse",
    background: "Background",
    settings: "Settings",
    randomSeed: "New seed",
    reset: "Reset",
    exportTitle: "Export",
    png: "PNG image",
    size: "Size",
    custom: "Other width",
    width: "Width in pixels",
    downloadPng: "Download the PNG",
    video: "WebM video",
    duration: "Length",
    quality: "Resolution",
    record: "Record the video",
    recording: (s: number) => `Recording… ${s} s`,
    noVideo: "This browser cannot record WebM video (no MediaRecorder): export a PNG or use Chrome, Edge or Firefox.",
    json: "JSON settings",
    downloadJson: "Download the JSON",
    copyJson: "Copy the JSON",
    importFile: "Import a file",
    paste: "Paste JSON settings",
    apply: "Apply",
    code: "Code",
    copyCode: "Copy the JSX",
    install: "Install the component",
    copied: "Copied",
    copyFail: "Copy failed: the clipboard was refused",
    pngDone: "PNG downloaded",
    pngFail: "PNG failed: WebGL is unavailable or the size is too large for this GPU",
    videoDone: "Video downloaded",
    videoFail: "Recording failed",
    jsonDone: "JSON downloaded",
    imported: "Settings imported",
    jsonSyntax: "This text is not valid JSON",
    jsonShape: "This JSON holds no light settings",
    reducedNote: "Your system asks for less animation: the preview shows a still frame. “Play” starts the animation anyway.",
    shapes: { fan: "Fan", spiral: "Spiral", cosmos: "Cosmos", horizon: "Horizon", rays: "Rays", beams: "Beams", waves: "Waves" } satisfies Record<LightRailsShape, string>,
    motions: { trails: "Trails", flow: "Continuous", pulse: "Pulse", still: "Still" } satisfies Record<LightRailsMotion, string>,
    ranges: {
      rails: "Number of rails",
      thickness: "Thickness",
      speed: "Speed",
      grain: "Grain",
      blur: "Blur",
      glow: "Glow",
      intensity: "Intensity",
      angle: "Angle",
      spread: "Opening",
      x: "Horizontal shift",
      y: "Vertical shift",
      seed: "Seed",
    } satisfies Record<LightRailsNumericKey, string>,
  },
};

const UNITS: Partial<Record<LightRailsNumericKey, string>> = { thickness: " px", angle: "°" };
const SLIDERS: LightRailsNumericKey[] = ["rails", "thickness", "speed", "intensity", "glow", "blur", "grain", "angle", "spread", "x", "y"];

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The « Studio de lumière »: every setting of <LightRails>, presets, and PNG, WebM, JSON and JSX exports. */
export function LightStudio() {
  const lang: Lang = useLocale() === "fr" ? "fr" : "en";
  const t = T[lang];
  const first = LIGHT_RAILS_PRESETS[0];
  const [settings, setSettings] = useState<LightRailsSettings>(first.settings);
  const [presetId, setPresetId] = useState<string | null>(first.id);
  const [aspect, setAspect] = useState<StudioAspect>("16:9");
  const [playing, setPlaying] = useState(true);
  const [forceMotion, setForceMotion] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [full, setFull] = useState(false);
  const [status, setStatus] = useState("");
  const [sizeIndex, setSizeIndex] = useState("1");
  const [customWidth, setCustomWidth] = useState(1920);
  const [videoSeconds, setVideoSeconds] = useState(6);
  const [videoShort, setVideoShort] = useState<720 | 1080>(1080);
  const [recording, setRecording] = useState<number | null>(null);
  const [videoType, setVideoType] = useState<string | null | undefined>(undefined);
  const [pasted, setPasted] = useState("");
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const rails = useRef<LightRailsHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const stopRecording = useRef<() => void>(() => {});

  const preset = getLightRailsPreset(presetId ?? undefined);
  const modified = preset ? JSON.stringify(preset.settings) !== JSON.stringify(settings) : false;
  const set = (patch: Partial<LightRailsSettings>) => setSettings((prev) => normalizeSettings({ ...prev, ...patch }, prev));
  const announce = (text: string) => {
    setStatus("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(text), 50);
  };

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(q.matches);
    on();
    q.addEventListener("change", on);
    const fs = () => setFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", fs);
    setVideoType(typeof MediaRecorder !== "undefined" && "captureStream" in HTMLCanvasElement.prototype ? pickVideoType((x) => MediaRecorder.isTypeSupported(x)) : null);
    return () => {
      q.removeEventListener("change", on);
      document.removeEventListener("fullscreenchange", fs);
      window.clearTimeout(timer.current);
      stopRecording.current();
    };
  }, []);

  // Still thumbnails of the presets, drawn one after the other on a single short-lived context each.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const p of LIGHT_RAILS_PRESETS) {
        if (cancelled) return;
        await new Promise((r) => requestAnimationFrame(r));
        const canvas = renderLightRailsImage(p.settings, 192, 108, { scale: 0.6 });
        if (!canvas) return;
        const url = canvas.toDataURL("image/png");
        if (!cancelled) setThumbs((prev) => ({ ...prev, [p.id]: url }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sizes = exportSizes(aspect);
  const pngSize = sizeIndex === "custom" ? customSize(aspect, customWidth) : (sizes[Number(sizeIndex)] ?? sizes[1]);
  const baseName = preset && !modified ? preset.name.fr : t.shapes[settings.shape];
  const jsx = useMemo(
    () => settingsToJsx(settings, preset ? { preset: preset.id, base: preset.settings, className: "h-[480px]" } : { className: "h-[480px]" }),
    [settings, preset],
  );
  const code = `import { LightRails } from "@/components/dahomey/lumieres/light-rails"\n\n${jsx}`;
  const animating = playing && (!reduced || forceMotion);

  const exportPng = () => {
    const width = stage.current?.getBoundingClientRect().width || 960;
    const canvas = renderLightRailsImage(settings, pngSize.width, pngSize.height, { time: rails.current?.time ?? 3.2, scale: pngSize.width / width });
    if (!canvas) return announce(t.pngFail);
    canvas.toBlob((blob) => (blob ? (download(blob, exportName(baseName, pngSize, "png")), announce(t.pngDone)) : announce(t.pngFail)), "image/png");
  };

  const record = () => {
    if (!videoType || recording !== null) return;
    const size = videoSize(aspect, videoShort);
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:-99999px;top:0;width:1px;height:1px;pointer-events:none;opacity:0";
    document.body.append(canvas);
    const renderer = createLightRailsRenderer(canvas);
    if (!renderer) {
      canvas.remove();
      return announce(t.videoFail);
    }
    const width = stage.current?.getBoundingClientRect().width || 960;
    renderer.resize(size.width, size.height, size.width / width);
    const start = performance.now();
    const t0 = rails.current?.time ?? 0;
    const frozen = settings;
    let raf = 0;
    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      renderer.render(frozen, frozen.motion === "still" ? 3.2 : t0 + elapsed * frozen.speed);
      setRecording(Math.min(videoSeconds, Math.floor(elapsed)));
      raf = requestAnimationFrame(draw);
    };
    renderer.render(frozen, t0);
    const stream = canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, { mimeType: videoType, videoBitsPerSecond: videoShort === 1080 ? 16_000_000 : 8_000_000 });
    const chunks: Blob[] = [];
    let finished = false;
    const cleanup = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(stopAt);
      stream.getTracks().forEach((track) => track.stop());
      renderer.dispose();
      canvas.remove();
      setRecording(null);
      stopRecording.current = () => {};
    };
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      cleanup();
      if (chunks.length) {
        download(new Blob(chunks, { type: "video/webm" }), exportName(baseName, size, "webm"));
        announce(t.videoDone);
      } else announce(t.videoFail);
    };
    recorder.onerror = () => {
      cleanup();
      announce(t.videoFail);
    };
    raf = requestAnimationFrame(draw);
    recorder.start(250);
    setRecording(0);
    const stopAt = window.setTimeout(() => recorder.state !== "inactive" && recorder.stop(), videoSeconds * 1000 + 100);
    stopRecording.current = () => (recorder.state !== "inactive" ? recorder.stop() : cleanup());
  };

  const importText = (text: string) => {
    const result = settingsFromJSON(text);
    if (!result.ok) return announce(result.error === "syntax" ? t.jsonSyntax : t.jsonShape);
    setSettings(result.settings);
    setPresetId(null);
    announce(t.imported);
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(t.copied);
    } catch {
      announce(t.copyFail);
    }
  };

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.current?.requestFullscreen?.();
  };

  return (
    <div className="px-1 pt-6 pb-16 sm:px-3.5 xl:px-0 xl:pt-7">
      <div className="mx-auto w-full max-w-[1280px]">
        <header className="mb-6 max-w-[720px]">
          <p className="text-xs font-medium tracking-[0.05em] text-(--faint) uppercase">{t.kicker}</p>
          <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-[-0.03em]">{t.title}</h1>
          <p className="mt-1.5 text-muted-foreground">{t.lead}</p>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
          <section aria-label={t.preview} className="grid min-w-0 gap-3 lg:sticky lg:top-4">
            <div
              ref={stage}
              className={cn("relative mx-auto w-full overflow-hidden rounded-xl bg-black", full && "rounded-none")}
              style={full ? { width: "100%", height: "100%" } : { aspectRatio: `${aspectRatio(aspect)}`, maxHeight: "72vh", maxWidth: `calc(72vh * ${aspectRatio(aspect)})` }}
              data-testid="light-stage"
            >
              <LightRails ref={rails} {...settings} paused={!animating} ignoreReducedMotion={forceMotion} className="absolute inset-0" />
              <div className="absolute top-3 right-3 flex gap-1.5">
                <StageButton
                  onClick={() => {
                    if (!playing || (reduced && !forceMotion)) {
                      setPlaying(true);
                      if (reduced) setForceMotion(true);
                    } else setPlaying(false);
                  }}
                >
                  {animating ? t.pause : t.play}
                </StageButton>
                <StageButton onClick={toggleFull}>{full ? t.exitFullscreen : t.fullscreen}</StageButton>
              </div>
              <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 font-mono text-[11px] text-white">
                {preset ? preset.name[lang] : t.shapes[settings.shape]}
                {modified && ` · ${t.modified}`}
              </p>
            </div>
            {reduced && !forceMotion && <p className="text-xs text-muted-foreground">{t.reducedNote}</p>}
            <Segmented label={t.frame} options={STUDIO_ASPECTS.map((a) => ({ value: a, label: a }))} value={aspect} onChange={setAspect} radio mono className="w-fit max-w-full overflow-x-auto" />

            <Panel title={t.exportTitle}>
              <div className="grid gap-3 md:grid-cols-2">
                <Group title={t.png}>
                  <Field label={t.size}>
                    {(id) => (
                      <select id={id} value={sizeIndex} onChange={(e) => setSizeIndex(e.target.value)} className={SELECT}>
                        {sizes.map((s, i) => (
                          <option key={i} value={String(i)}>
                            {s.width} × {s.height}
                          </option>
                        ))}
                        <option value="custom">{t.custom}</option>
                      </select>
                    )}
                  </Field>
                  {sizeIndex === "custom" && (
                    <Field label={t.width}>
                      {(id) => (
                        <div className="flex items-center gap-2">
                          <input id={id} type="number" min={64} max={8192} step={1} value={customWidth} onChange={(e) => setCustomWidth(Number(e.target.value))} className={cn(SELECT, "w-28")} />
                          <span className="font-mono text-[11px] text-muted-foreground">
                            → {pngSize.width} × {pngSize.height}
                          </span>
                        </div>
                      )}
                    </Field>
                  )}
                  <Button variant="soft" size="sm" onClick={exportPng} className="w-fit">
                    {t.downloadPng}
                  </Button>
                </Group>
                <Group title={t.video}>
                  {videoType === null ? (
                    <p className="text-xs text-muted-foreground">{t.noVideo}</p>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <Field label={t.duration}>
                          {(id) => (
                            <select id={id} value={videoSeconds} onChange={(e) => setVideoSeconds(Number(e.target.value))} className={SELECT} disabled={recording !== null}>
                              {[4, 6, 10, 15].map((s) => (
                                <option key={s} value={s}>
                                  {s} s
                                </option>
                              ))}
                            </select>
                          )}
                        </Field>
                        <Field label={t.quality}>
                          {(id) => (
                            <select id={id} value={videoShort} onChange={(e) => setVideoShort(Number(e.target.value) as 720 | 1080)} className={SELECT} disabled={recording !== null}>
                              <option value={720}>720p</option>
                              <option value={1080}>1080p</option>
                            </select>
                          )}
                        </Field>
                      </div>
                      <Button variant="soft" size="sm" onClick={record} disabled={recording !== null || videoType === undefined} className="w-fit">
                        {recording !== null ? t.recording(recording) : t.record}
                      </Button>
                    </>
                  )}
                </Group>
                <Group title={t.json}>
                  <div className="flex flex-wrap gap-1.5">
                    <Button variant="soft" size="sm" onClick={() => (download(new Blob([settingsToJSON(settings)], { type: "application/json" }), exportName(baseName, null, "json")), announce(t.jsonDone))}>
                      {t.downloadJson}
                    </Button>
                    <Button variant="soft" size="sm" onClick={() => copy(settingsToJSON(settings))}>
                      {t.copyJson}
                    </Button>
                    <label className="inline-flex h-8 cursor-pointer items-center rounded-md bg-surface-2 px-3 text-xs font-medium focus-within:ring-2 focus-within:ring-ring hover:bg-surface-3">
                      {t.importFile}
                      <input
                        type="file"
                        accept=".json,application/json"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file && file.size < 64_000) file.text().then(importText, () => announce(t.jsonSyntax));
                          else if (file) announce(t.jsonShape);
                        }}
                      />
                    </label>
                  </div>
                  <Field label={t.paste}>
                    {(id) => (
                      <div className="grid gap-1.5">
                        <textarea id={id} rows={3} value={pasted} onChange={(e) => setPasted(e.target.value)} spellCheck={false} className="rounded-md bg-surface-2 p-2 font-mono text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                        <Button variant="soft" size="sm" className="w-fit" disabled={!pasted.trim()} onClick={() => importText(pasted)}>
                          {t.apply}
                        </Button>
                      </div>
                    )}
                  </Field>
                </Group>
                <Group title={t.code}>
                  <pre tabIndex={0} aria-label={t.code} className="max-h-48 overflow-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="light-code">
                    {code}
                  </pre>
                  <Button variant="soft" size="sm" className="w-fit" onClick={() => copy(code)}>
                    {t.copyCode}
                  </Button>
                  <p className="text-xs text-muted-foreground">{t.install}</p>
                  <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
                    <code className="min-w-0 flex-1 truncate font-mono text-xs">{installCommand("pnpm", "light-rails")}</code>
                    <CopyButton text={installCommand("pnpm", "light-rails")} label={t.install} />
                  </div>
                </Group>
              </div>
            </Panel>
            <p className="sr-only" aria-live="polite">
              {status}
            </p>
          </section>

          <div className="grid min-w-0 gap-3">
            <Panel title={t.presets} aside={preset && modified ? t.modified : undefined}>
              <ul className="grid grid-cols-3 gap-1.5">
                {LIGHT_RAILS_PRESETS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-pressed={presetId === p.id}
                      title={p.mood[lang]}
                      onClick={() => {
                        setSettings(p.settings);
                        setPresetId(p.id);
                      }}
                      className="group grid w-full gap-1 rounded-lg p-1 text-left outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 motion-reduce:transition-none"
                    >
                      <span
                        aria-hidden="true"
                        className="block aspect-video w-full rounded-md bg-cover bg-center"
                        style={{ backgroundImage: thumbs[p.id] ? `url(${thumbs[p.id]})` : `linear-gradient(135deg, ${p.settings.colors.join(", ")})`, backgroundColor: p.settings.background }}
                      />
                      <span className="truncate px-0.5 text-[11.5px]">{p.name[lang]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title={t.shape}>
              <div role="group" aria-label={t.shape} className="grid grid-cols-4 gap-1">
                {LIGHT_RAILS_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    aria-pressed={settings.shape === shape}
                    onClick={() => set({ shape })}
                    className="h-8 truncate rounded-md bg-surface-2 px-1.5 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none"
                  >
                    {t.shapes[shape]}
                  </button>
                ))}
              </div>
            </Panel>

            <Panel title={t.motion}>
              <Segmented label={t.motion} options={LIGHT_RAILS_MOTIONS.map((m) => ({ value: m, label: t.motions[m] }))} value={settings.motion} onChange={(motion) => set({ motion })} radio className="w-full" />
            </Panel>

            <Panel title={t.colors} aside={`${settings.colors.length} / 6`}>
              <ol className="grid gap-1.5">
                {settings.colors.map((c, i) => (
                  <li key={i}>
                    <ColorRow
                      label={t.stop(i + 1)}
                      value={c}
                      onChange={(v) => set({ colors: settings.colors.map((x, k) => (k === i ? v : x)) })}
                      remove={settings.colors.length > 2 ? { label: t.remove(i + 1), onClick: () => set({ colors: settings.colors.filter((_, k) => k !== i) }) } : undefined}
                    />
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-1.5">
                <Button variant="soft" size="sm" disabled={settings.colors.length >= 6} onClick={() => set({ colors: [...settings.colors, settings.colors[settings.colors.length - 2] ?? settings.colors[0]] })}>
                  {t.addColor}
                </Button>
                <Button variant="soft" size="sm" onClick={() => set({ colors: [...settings.colors].reverse() })}>
                  {t.reverse}
                </Button>
              </div>
              <ColorRow label={t.background} value={settings.background} onChange={(background) => set({ background })} />
            </Panel>

            <Panel title={t.settings}>
              {SLIDERS.map((key) => {
                const [min, max, step] = LIGHT_RAILS_RANGES[key];
                return <Range key={key} label={t.ranges[key]} value={settings[key]} min={min} max={max} step={step} unit={UNITS[key] ?? ""} onChange={(v) => set({ [key]: v })} />;
              })}
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Range label={t.ranges.seed} value={settings.seed} min={0} max={999} step={1} unit="" onChange={(seed) => set({ seed })} />
                </div>
                <Button variant="soft" size="sm" onClick={() => set({ seed: Math.floor(Math.random() * 1000) })}>
                  {t.randomSeed}
                </Button>
              </div>
            </Panel>

            <Button
              variant="soft"
              size="sm"
              className="w-fit"
              disabled={!modified && presetId !== null}
              onClick={() => {
                const p = preset ?? first;
                setSettings(p.settings);
                setPresetId(p.id);
              }}
            >
              {t.reset}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

const SELECT = "h-8 rounded-md bg-surface-2 px-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

function StageButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-8 rounded-full bg-black/60 px-3 text-xs font-medium text-white outline-none transition-colors hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
    >
      {children}
    </button>
  );
}

function Panel({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 rounded-xl bg-surface-1 p-3.5" aria-label={title}>
      <h2 className="flex items-center justify-between text-[13px] font-semibold">
        {title}
        {aside && <span className="font-mono text-[11px] font-normal text-muted-foreground">{aside}</span>}
      </h2>
      {children}
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid min-w-0 content-start gap-2 rounded-lg bg-surface-2/50 p-3">
      <legend className="float-left mb-1 text-xs font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

function Range({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  const id = useId();
  const digits = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
  return (
    <div className="grid gap-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-mono text-[11px] text-foreground">
          {value.toFixed(digits)}
          {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
    </div>
  );
}

/** A colour: the native picker and its hex text, kept in step; the text is applied once it is a valid colour. */
function ColorRow({ label, value, onChange, remove }: { label: string; value: string; onChange: (v: string) => void; remove?: { label: string; onClick: () => void } }) {
  const id = useId();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <div className="flex items-center gap-2">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="h-8 w-10 shrink-0 cursor-pointer rounded-md bg-surface-2 p-0.5" />
      <label htmlFor={id} className="w-24 shrink-0 text-xs text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          const hex = normalizeHex(e.target.value);
          if (hex) onChange(hex);
        }}
        onBlur={() => setText(value)}
        className="h-8 min-w-0 flex-1 rounded-md bg-surface-2 px-2 font-mono text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {remove && (
        <button type="button" onClick={remove.onClick} aria-label={remove.label} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          ×
        </button>
      )}
    </div>
  );
}

