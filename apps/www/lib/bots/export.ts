import { installCommand as install, type PackageManager } from "@/lib/site/install";
import type { Bot3DState } from "@/registry/dahomey/ui/bot-3d/motion";
import { TONE_VAR, type BotDesign } from "./curated";

export const ITEM_NAME = "bot-3d";
/** Where the installed component lives in a project. */
export const IMPORT_PATH = "@/components/dahomey/bot-3d/bot-3d";
/** The PNG sizes offered, in pixels. */
export const PNG_SIZES = [256, 512, 1024] as const;

/** `pnpm dlx shadcn@latest add @dahomey/bot-3d`, or with `url` the item's full URL. */
export const installCommand = (pm: PackageManager = "pnpm", options: { url?: boolean } = {}) => install(pm, ITEM_NAME, options);

/** A fresh random seed, e.g. `bot-k3x9q2`. */
export function randomSeed(random: () => number = Math.random): string {
  return "bot-" + Array.from({ length: 6 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(random() * 32)]).join("");
}

/** A design's colours as props: a theme token, or a custom colour when given. */
export function colorProps(design: BotDesign, custom: { color: string | null; accent: string | null }) {
  return { color: custom.color ?? TONE_VAR[design.tone], accent: custom.accent ?? TONE_VAR[design.light] };
}

/** How the installed component draws this exact bot. */
export function usageSnippet(
  name: string,
  design: BotDesign,
  options: { state: Bot3DState; color: string | null; accent: string | null },
): string {
  const { color, accent } = colorProps(design, options);
  const label = /^[^"&{}<>\\]*$/.test(name) ? `label="${name}"` : `label={${JSON.stringify(name)}}`;
  const props = [`kind="${design.kind}"`, `eyes="${design.eyes}"`, `accessory="${design.accessory}"`];
  if (design.variant) props.push(`variant={${design.variant}}`);
  props.push(`color="${color}"`, `accent="${accent}"`);
  if (options.state !== "idle") props.push(`state="${options.state}"`);
  props.push("size={160}", label);
  return [`import { Bot3D } from "${IMPORT_PATH}";`, "", `<Bot3D ${props.join(" ")} />`].join("\n");
}

/** A file name from a seed. */
export const fileName = (seed: string) =>
  seed
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "bot";

/** Saves a blob under `name` through a temporary link. */
export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
