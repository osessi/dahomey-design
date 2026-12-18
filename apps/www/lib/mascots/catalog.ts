import bip from "@/registry/dahomey/ui/mascot/characters/bip";
import hulo from "@/registry/dahomey/ui/mascot/characters/hulo";
import ife from "@/registry/dahomey/ui/mascot/characters/ife";
import kameo from "@/registry/dahomey/ui/mascot/characters/kameo";
import kpo from "@/registry/dahomey/ui/mascot/characters/kpo";
import lenti from "@/registry/dahomey/ui/mascot/characters/lenti";
import munch from "@/registry/dahomey/ui/mascot/characters/munch";
import pango from "@/registry/dahomey/ui/mascot/characters/pango";
import plouf from "@/registry/dahomey/ui/mascot/characters/plouf";
import roux from "@/registry/dahomey/ui/mascot/characters/roux";
import tumi from "@/registry/dahomey/ui/mascot/characters/tumi";
import type { MascotCharacter, MascotMaterial, MascotMood } from "@/registry/dahomey/ui/mascot/types";

/** Every mascot of the collection, Kpo first: the leopard is Dahomey's emblem. */
export const MASCOTS: readonly MascotCharacter[] = [kpo, tumi, hulo, roux, plouf, lenti, pango, kameo, bip, ife, munch];

/** Mascots drawn by Dahomey Design; Munch comes from Hairline's free MIT starter. */
export const THIRD_PARTY_MASCOTS: Record<string, string> = { munch: "Hairline, MIT" };

export const MASCOT_COUNT = MASCOTS.length;

export const mascotBySlug = (slug: string) => MASCOTS.find((m) => m.slug === slug);

export const MOOD_LABELS: Record<MascotMood, string> = {
  idle: "Calme",
  happy: "Joyeux",
  thinking: "Pensif",
  sleepy: "Endormi",
  surprised: "Surpris",
  love: "Amoureux",
  sad: "Triste",
  excited: "Ravi",
  waving: "Salue",
  grumpy: "Grognon",
};

export const MATERIAL_LABELS: Record<MascotMaterial, string> = {
  plush: "Peluche",
  clay: "Terre cuite",
  ceramic: "Céramique émaillée",
  felt: "Feutre",
};

export const MATERIAL_NOTES: Record<MascotMaterial, string> = {
  plush: "Poils dessinés brin à brin, qu'on caresse au pointeur.",
  clay: "Modelée à la main : creux de doigts, grain, points sombres.",
  ceramic: "Un émail brillant qui reflète un studio photo.",
  felt: "Fibres pressées, lumière douce, contour duveteux.",
};

/** The registry item of the engine, and of each character. */
export const ENGINE_ITEM = "mascot";
export const itemName = (slug: string) => `mascot-${slug}`;
/** Where the installed files live in a project. */
export const IMPORT_PATH = "@/components/dahomey/mascot/mascot";
export const characterImport = (slug: string) => `@/components/dahomey/mascot/characters/${slug}`;
export const PNG_SIZES = [256, 512, 1024] as const;

/** A JavaScript identifier for a character's default import. */
export const identifier = (slug: string) => slug.replace(/[^a-z0-9]/gi, "") || "mascot";

/** How the installed component draws this exact mascot. */
export function usageSnippet(
  character: MascotCharacter,
  options: { material: MascotMaterial; mood: MascotMood; color: string | null },
): string {
  const id = identifier(character.slug);
  const props = [`character={${id}}`];
  if (options.material !== character.material) props.push(`material="${options.material}"`);
  if (options.mood !== "idle") props.push(`mood="${options.mood}"`);
  if (options.color) props.push(`color="${options.color}"`);
  props.push("size={240}", `label="${character.name}"`);
  return [`import { Mascot } from "${IMPORT_PATH}";`, `import ${id} from "${characterImport(character.slug)}";`, "", `<Mascot ${props.join(" ")} />`].join("\n");
}

/** A file name for a PNG. */
export const pngName = (character: MascotCharacter, material: MascotMaterial, mood: MascotMood, size: number) =>
  `${character.slug}-${material}-${mood}-${size}.png`;
