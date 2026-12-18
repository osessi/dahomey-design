import { commentText } from "@/lib/icons/export";
import { installCommand, itemUrl, SITE_URL, type PackageManager } from "@/lib/site/install";
import { SOUND_SLUG, soundAudioPath, type SoundEntry, type SoundIndex } from "./types";

/*
 * What the sound page copies and installs: one module per sound, holding the
 * MP3 as a data URI (it plays offline, from any host), with the credit of its
 * Kenney pack. It depends on the use-sound item (engine, hook, settings).
 */

export const soundItemName = (slug: string) => `sound-${slug}`;

/** "click-001" → "click001Sound"; a leading digit gets a "sound" prefix. */
export function soundExportName(slug: string): string {
  const camel = slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return /^\d/.test(camel) ? `sound${camel}Sound` : `${camel}Sound`;
}

/** Where the installed module lands, and how it is imported. */
export const soundModulePath = (slug: string) => `components/dahomey/sound/sounds/${slug}`;

/** shadcn command that installs one sound: `@dahomey/sound-…`, or with `url` its full URL. */
export function soundInstallCommand(slug: string, options: { url?: boolean; pm?: PackageManager } = {}): string {
  return installCommand(options.pm ?? "pnpm", soundItemName(slug), { url: options.url });
}

/** How to play the installed sound. */
export function soundUsage(slug: string): string {
  const name = soundExportName(slug);
  return [
    `import { useSound } from "@/components/dahomey/sound/use-sound";`,
    `import { ${name} } from "@/${soundModulePath(slug)}";`,
    "",
    `const [play] = useSound(${name});`,
    "",
    `<button onClick={() => play()}>Jouer</button>`,
  ].join("\n");
}

/** Absolute URL of the hosted MP3. */
export const soundFileUrl = (slug: string) => `${SITE_URL}${soundAudioPath(slug)}`;

/** The credit of a sound, safe inside a comment. */
export function soundNotice(index: Pick<SoundIndex, "packs" | "source">, sound: SoundEntry): string[] {
  const pack = index.packs[sound.pack];
  return [
    commentText(`${sound.title}: ${pack.name} by Kenney (${pack.url}), file ${sound.file}.`),
    commentText(`Licence: CC0 1.0 (public domain dedication), free for any use; credit to Kenney appreciated.`),
    commentText(`Via ${index.source.name} (${index.source.repo}, ${index.source.license}).`),
  ].filter(Boolean);
}

/** Source of the module a sound's registry item installs. */
export function soundModuleSource(index: Pick<SoundIndex, "packs" | "source">, sound: SoundEntry, mp3: Uint8Array): string {
  if (!SOUND_SLUG.test(sound.slug)) throw new Error(`invalid sound slug: ${sound.slug}`);
  const name = soundExportName(sound.slug);
  const base64 = Buffer.from(mp3).toString("base64");
  // The notice comes after the import: the shadcn CLI drops a file's leading comment.
  return [
    'import type { SoundAsset } from "../sound-engine";',
    "",
    "/*",
    ...soundNotice(index, sound).map((l) => ` * ${l}`),
    " */",
    `export const ${name}: SoundAsset = {`,
    `  name: ${JSON.stringify(sound.slug)},`,
    `  src: "data:audio/mpeg;base64,${base64}",`,
    `  duration: ${(sound.ms / 1000).toFixed(3)},`,
    '  license: "CC0-1.0",',
    '  author: "Kenney",',
    "};",
    "",
    `export default ${name};`,
    "",
  ].join("\n");
}

/** The shadcn registry item of one sound. */
export function soundRegistryItem(index: Pick<SoundIndex, "packs" | "source" | "categories">, sound: SoundEntry, mp3: Uint8Array) {
  if (!SOUND_SLUG.test(sound.slug)) throw new Error(`invalid sound slug: ${sound.slug}`);
  const pack = index.packs[sound.pack];
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: soundItemName(sound.slug),
    type: "registry:lib",
    title: `${sound.title} sound`,
    description: `${sound.desc ? `${sound.desc} ` : ""}From Kenney's ${pack.name} (CC0). Play it with useSound from @dahomey/use-sound.`,
    registryDependencies: [itemUrl("use-sound")],
    files: [
      {
        path: `registry/dahomey/ui/sound/sounds/${sound.slug}.ts`,
        type: "registry:lib",
        target: `@components/dahomey/sound/sounds/${sound.slug}.ts`,
        content: soundModuleSource(index, sound, mp3),
      },
    ],
    meta: {
      category: index.categories[sound.cat]?.id,
      duration: sound.ms / 1000,
      bytes: sound.bytes,
      format: "mp3",
      license: "CC0-1.0",
      author: "Kenney",
      pack: pack.name,
      packUrl: pack.url,
      file: soundFileUrl(sound.slug),
      source: index.source.name,
      pro: false,
    },
  };
}
