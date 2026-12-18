/*
 * The « Typographie » page: the fonts people can try, the reading presets, and
 * what they copy (the CSS preset, the font setup, the install command).
 * The fonts are the 11 of vip/ui's typography presets, all under the SIL Open
 * Font License 1.1; each is a registry item (registry-typography.json).
 */
import { addPrefix, type PackageManager } from "@/lib/site/install";

export type FontKind = "sans" | "serif" | "mono";

export type FontOption = {
  id: string;
  name: string;
  kind: FontKind;
  /** The CSS variable next/font sets. */
  variable: string;
  /** The next/font/google loader. */
  loader: string;
  designer: string;
};

export const FONTS: FontOption[] = [
  { id: "geist", name: "Geist", kind: "sans", variable: "--font-geist-sans", loader: "Geist", designer: "Vercel" },
  { id: "inter", name: "Inter", kind: "sans", variable: "--font-inter", loader: "Inter", designer: "Rasmus Andersson" },
  { id: "ibm-plex-sans", name: "IBM Plex Sans", kind: "sans", variable: "--font-ibm-plex-sans", loader: "IBM_Plex_Sans", designer: "Mike Abbink, Bold Monday" },
  { id: "figtree", name: "Figtree", kind: "sans", variable: "--font-figtree", loader: "Figtree", designer: "Erik Kennedy" },
  { id: "manrope", name: "Manrope", kind: "sans", variable: "--font-manrope", loader: "Manrope", designer: "Mikhail Sharanda" },
  { id: "source-serif", name: "Source Serif 4", kind: "serif", variable: "--font-source-serif", loader: "Source_Serif_4", designer: "Frank Grießhammer" },
  { id: "newsreader", name: "Newsreader", kind: "serif", variable: "--font-newsreader", loader: "Newsreader", designer: "Production Type" },
  { id: "lora", name: "Lora", kind: "serif", variable: "--font-lora", loader: "Lora", designer: "Cyreal" },
  { id: "geist-mono", name: "Geist Mono", kind: "mono", variable: "--font-geist-mono", loader: "Geist_Mono", designer: "Vercel" },
  { id: "jetbrains-mono", name: "JetBrains Mono", kind: "mono", variable: "--font-jetbrains-mono", loader: "JetBrains_Mono", designer: "JetBrains" },
  { id: "ibm-plex-mono", name: "IBM Plex Mono", kind: "mono", variable: "--font-ibm-plex-mono", loader: "IBM_Plex_Mono", designer: "Mike Abbink, Bold Monday" },
];

export const KIND_LABEL: Record<FontKind, string> = { sans: "Sans-serif", serif: "Serif", mono: "Chasse fixe" };

export function findFont(id: string): FontOption {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

export type TypographySettings = {
  heading: string;
  body: string;
  mono: string;
  /** Text size, px. */
  size: number;
  /** Line height. */
  leading: number;
  /** Space between blocks, em. */
  flow: number;
  /** Line length, ch; null for the container's width. */
  measure: number | null;
};

export type PresetId = "docs" | "lecture" | "compact" | "discussion";

export const PRESETS: { id: PresetId; label: string; settings: TypographySettings }[] = [
  { id: "docs", label: "Documentation", settings: { heading: "geist", body: "geist", mono: "geist-mono", size: 15, leading: 1.75, flow: 1.25, measure: 72 } },
  { id: "lecture", label: "Lecture", settings: { heading: "newsreader", body: "newsreader", mono: "jetbrains-mono", size: 19, leading: 1.6, flow: 1.25, measure: 65 } },
  { id: "compact", label: "Compact", settings: { heading: "inter", body: "inter", mono: "jetbrains-mono", size: 14, leading: 1.5, flow: 0.875, measure: null } },
  { id: "discussion", label: "Discussion", settings: { heading: "geist", body: "geist", mono: "geist-mono", size: 14, leading: 1.6, flow: 1, measure: null } },
];

export const SIZES = [13, 14, 15, 16, 17, 18, 19, 20];
export const LEADINGS = [
  { value: 1.5, label: "Serré" },
  { value: 1.6, label: "Compact" },
  { value: 1.75, label: "Normal" },
  { value: 1.9, label: "Aéré" },
];
export const FLOWS = [
  { value: 0.875, label: "Serré" },
  { value: 1, label: "Compact" },
  { value: 1.25, label: "Normal" },
  { value: 1.5, label: "Aéré" },
];
export const MEASURES: (number | null)[] = [60, 65, 72, 80, null];

const round = (n: number) => Number(n.toFixed(3)).toString();

/** The CSS variables a preset sets on its .typography element. */
export function presetStyle(s: TypographySettings): Record<string, string> {
  return {
    "--typography-font-body": `var(${findFont(s.body).variable})`,
    "--typography-font-heading": `var(${findFont(s.heading).variable})`,
    "--typography-font-mono": `var(${findFont(s.mono).variable})`,
    "--typography-size": `${round(s.size)}px`,
    "--typography-leading": round(s.leading),
    "--typography-flow": `${round(s.flow)}em`,
  };
}

/** The preset as a CSS rule to paste after the stylesheet. */
export function presetCss(s: TypographySettings, selector = ".typography"): string {
  const lines = Object.entries(presetStyle(s)).map(([k, v]) => `  ${k}: ${v};`);
  if (s.measure !== null) lines.push(`  max-width: ${s.measure}ch;`);
  return `${selector} {\n${lines.join("\n")}\n}`;
}

/** The fonts a preset uses, once each. */
export function usedFonts(s: TypographySettings): FontOption[] {
  return [...new Set([s.heading, s.body, s.mono])].map(findFont);
}

const camel = (id: string) => id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** app/layout.tsx with the preset's fonts loaded by next/font (self-hosted at build time). */
export function fontSetup(s: TypographySettings): string {
  const fonts = usedFonts(s);
  const imports = `import { ${fonts.map((f) => f.loader).sort().join(", ")} } from "next/font/google";`;
  const loaders = fonts.map((f) => `const ${camel(f.id)} = ${f.loader}({ subsets: ["latin"], variable: "${f.variable}"${f.loader.startsWith("IBM_Plex") ? `, weight: ${f.kind === "mono" ? '["400", "500"]' : '["400", "500", "600"]'}` : ""} });`);
  const classes = fonts.map((f) => `\${${camel(f.id)}.variable}`).join(" ");
  return `${imports}\n\n${loaders.join("\n")}\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="fr" className={\`${classes}\`}>\n      <body>{children}</body>\n    </html>\n  );\n}`;
}

/** One command: the stylesheet and the preset's fonts. */
export function typographyInstall(pm: PackageManager, s: TypographySettings): string {
  return `${addPrefix(pm)} ${["typographie", ...usedFonts(s).map((f) => `font-${f.id}`)].map((n) => `@dahomey/${n}`).join(" ")}`;
}

/** The preset that matches the settings exactly, if any. */
export function matchingPreset(s: TypographySettings): PresetId | null {
  return PRESETS.find((p) => (Object.keys(p.settings) as (keyof TypographySettings)[]).every((k) => p.settings[k] === s[k]))?.id ?? null;
}
