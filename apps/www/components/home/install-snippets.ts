import type { Palette } from "@/lib/theme/presets";
import { installCommand, type PackageManager } from "@/lib/site/install";

/** Items offered by the installation section, with what the snippets need to say about them. */
export const INSTALL_ITEMS = [
  {
    name: "button",
    component: "Button",
    options: "primary, secondary, tonal, silver, soft, link, icon, destructive ; loading, shortcut",
    usage: '<Button shortcut="Enter">Continuer</Button>',
  },
  {
    name: "fa-loader",
    component: "FaLoader",
    options: "signe fixe ou marche des 256 signes, tailles sm, md, lg",
    usage: '<FaLoader size="md" label="Chargement" />',
  },
  {
    name: "avatar-du",
    component: "AvatarDu",
    options: "signe dérivé du nom, tailles sm, md, lg, xl, initiales",
    usage: '<AvatarDu seed="Sêssi" size="lg" />',
  },
  {
    name: "orb",
    // The orb installs as a folder (components/dahomey/orb/): the component is orb.tsx inside it.
    file: "orb/orb",
    component: "Orb",
    options: "états sleeping, listening, thinking, consulting, acting, confirming, speaking",
    usage: '<Orb state="listening" followPointer />',
  },
  {
    name: "toast",
    component: "Toaster",
    options: "toast(), toast.success(), toast.promise(), action Annuler",
    usage: "<Toaster />",
  },
] as const;

export type InstallItem = (typeof INSTALL_ITEMS)[number];
export type InstallWay = "cli" | "code" | "ia";

/** Import line as written in a project where shadcn put the item in components/dahomey. */
export function importLine(item: InstallItem): string {
  return `import { ${item.component} } from "@/components/dahomey/${"file" in item ? item.file : item.name}"`;
}

/** Prompt for an AI assistant, carrying the active palette's three colours. */
export function aiPrompt(item: InstallItem, palette: Palette): string {
  return [
    `Ajoute à mon projet React + Tailwind v4 le composant ${item.component} de Dahomey Design (@dahomey/${item.name}).`,
    `Options : ${item.options}.`,
    `Couleurs : primaire ${palette.primary}, secondaire ${palette.brand2}, tertiaire ${palette.brand3}.`,
    "Coins de 6 à 12 px, surfaces séparées par la teinte, sans contour, sans ombre ni dégradé.",
  ].join("\n");
}

/** The text the copy button copies for a way of installing. */
export function snippetText(way: InstallWay, item: InstallItem, pm: PackageManager, palette: Palette): string {
  if (way === "cli") return installCommand(pm, item.name);
  if (way === "code") return `${importLine(item)}\n\nexport function Demo() {\n  return ${item.usage}\n}`;
  return aiPrompt(item, palette);
}
