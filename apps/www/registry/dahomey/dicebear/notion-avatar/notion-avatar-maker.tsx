"use client";

/**
 * Notion Avatar maker: pick, shuffle, flip, download.
 * Notion Avatar Maker by Mayandev (Phillip Zou), illustrations by Felix Wong (Noto avatar pack), CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/). The app's own code (MIT) is not reused.
 * Source: https://github.com/Mayandev/notion-avatar at 7c31240.
 * Adapted for Dahomey Design: paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { NOTION_AVATAR_PARTS, NotionAvatar, notionAvatarConfig, notionAvatarSvg, type NotionAvatarConfig, type NotionAvatarPart } from "./notion-avatar";

/** The parts the maker lets you pick, with their French names. */
const TABS: [NotionAvatarPart, string][] = [
  ["face", "Visage"],
  ["hair", "Cheveux"],
  ["eyes", "Yeux"],
  ["eyebrows", "Sourcils"],
  ["nose", "Nez"],
  ["mouth", "Bouche"],
  ["glasses", "Lunettes"],
  ["beard", "Barbe"],
  ["accessories", "Accessoires"],
  ["details", "Détails"],
  ["festival", "Fêtes"],
];

const chip = "inline-flex h-8 items-center rounded-md px-2.5 text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring";

export type NotionAvatarMakerProps = {
  /** The first avatar shown. */
  seed?: string;
  /** Under 160: the avatar alone (a thumbnail). From 160: the full maker, avatar this size. */
  size?: number;
  /** Called with the parts on every change. */
  onChange?: (config: NotionAvatarConfig) => void;
  className?: string;
};

/** A Notion-style avatar maker: pick each part, shuffle, flip, download the SVG. */
export function NotionAvatarMaker({ seed = "Afi", size = 240, onChange, className }: NotionAvatarMakerProps) {
  const [config, setConfig] = useState<NotionAvatarConfig>(() => notionAvatarConfig(seed));
  const [tab, setTab] = useState<NotionAvatarPart>("hair");
  const [flip, setFlip] = useState(false);
  const update = (next: NotionAvatarConfig) => {
    setConfig(next);
    onChange?.(next);
  };
  const shuffle = () => update(notionAvatarConfig(Math.random().toString(36).slice(2)));
  const download = () => {
    const url = URL.createObjectURL(new Blob([notionAvatarSvg(config, { flip })], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "avatar.svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const button = `${chip} bg-secondary text-secondary-foreground hover:bg-accent`;

  // A thumbnail: the avatar alone.
  if (size < 160) return <NotionAvatar config={config} size={size} label="Avatar" className={className} />;

  const tabName = TABS.find(([p]) => p === tab)?.[1] ?? "";
  const optional = !["face", "nose", "mouth", "eyes", "eyebrows"].includes(tab);
  return (
    <div className={className} style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20, maxWidth: 680 }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 8 }}>
        <NotionAvatar config={config} size={size} flip={flip} label="Ton avatar" />
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4 }}>
          <button type="button" onClick={shuffle} className={button}>
            Au hasard
          </button>
          <button type="button" aria-pressed={flip} onClick={() => setFlip(!flip)} className={button}>
            Retourner
          </button>
          <button type="button" onClick={download} className={button}>
            SVG
          </button>
        </div>
      </div>
      <div style={{ display: "grid", gap: 8, width: 400, maxWidth: "100%" }}>
        <div role="group" aria-label="Partie à choisir" style={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
          {TABS.map(([part, name]) => (
            <button
              key={part}
              type="button"
              aria-pressed={tab === part}
              onClick={() => setTab(part)}
              className={`${chip} h-7 px-2 text-muted-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground`}
            >
              {name}
            </button>
          ))}
        </div>
        <div role="group" aria-label={tabName} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))", gap: 4, maxHeight: Math.max(160, size - 20), overflowY: "auto" }}>
          {NOTION_AVATAR_PARTS[tab].map((_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={config[tab] === i}
              aria-label={`${tabName} ${optional && i === 0 ? "aucun" : optional ? i : i + 1}`}
              onClick={() => update({ ...config, [tab]: i })}
              className="grid place-items-center rounded-md p-0.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:ring-2 aria-pressed:ring-primary"
            >
              <NotionAvatar config={{ ...config, [tab]: i }} size={44} background="none" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
