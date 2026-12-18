"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import * as React from "react";
import type { ItemMeta } from "@/lib/registry/types";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { Segmented } from "@/components/home/segmented";
import { CodeView } from "./code-view";
import { CopyButton } from "./copy-button";
import type { CodeLine } from "./highlight";
import { Label } from "@/registry/dahomey/ui/label";
import { Switch } from "@/registry/dahomey/ui/switch";
import { installCommand, itemUrl, PACKAGE_MANAGERS, SETUP_HREF, type PackageManager } from "@/lib/site/install";
import { buildPrompt } from "./prompt-builder";

export type SourceFile = {
  /** File name, e.g. button.tsx. */
  name: string;
  /** Where `shadcn add` writes it in a project, e.g. components/dahomey/button.tsx. */
  target: string;
  content: string;
  lines: CodeLine[];
};

const HEX = /(#[0-9a-f]{6})/gi;

/** The prompt, with each colour shown next to its hex code. */
export function PromptText({ text }: { text: string }) {
  return text.split(HEX).map((part, i) =>
    i % 2 ? (
      <span key={i} className="hl-s whitespace-nowrap">
        <i
          aria-hidden="true"
          className="mr-1 inline-block size-2.5 translate-y-px rounded-[3px] align-baseline"
          style={{ background: part }}
        />
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  );
}

/** Short choices beside the tabs, as a radio group (one tab stop, arrow keys). */
function RadioPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <Segmented
      label={label}
      radio
      mono
      className="ml-auto flex-wrap"
      value={value}
      onChange={(v) => onChange(v)}
      options={options.map((o) => ({ value: o, label: o }))}
    />
  );
}

const block = "relative mx-2 mb-2 min-h-16 rounded-[10px] bg-surface-2 py-[18px] pr-28 pl-5 font-mono text-[13px] leading-[1.7]";

export function InstallTabs({ item, files }: { item: ItemMeta; files: SourceFile[] }) {
  const t = useTranslations("installTabs");
  const { mode, preset, custom } = useTheme();
  const [tab, setTab] = React.useState("cli");
  const [pm, setPm] = React.useState<PackageManager>("pnpm");
  const [fileIndex, setFileIndex] = React.useState(0);
  const palette = custom ?? PRESETS[preset][mode];
  const prompt = buildPrompt(item, palette);
  const [byUrl, setByUrl] = React.useState(false);
  const command = installCommand(pm, item.name, { url: byUrl });
  const target = byUrl ? itemUrl(item.name) : `@dahomey/${item.name}`;
  const file = files[fileIndex] ?? files[0];

  return (
    <div className="overflow-hidden rounded-[14px] bg-surface-1">
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <div className="flex flex-wrap items-center gap-1 p-2">
          <TabsList className="dh-seg-tabs dh-card-tabs" aria-label={t("label")}>
            <TabsTrigger value="cli">{t("cli")}</TabsTrigger>
            <TabsTrigger value="code">{t("code")}</TabsTrigger>
            <TabsTrigger value="prompt">{t("prompt")}</TabsTrigger>
          </TabsList>
          {tab === "cli" && (
            <RadioPills label={t("packageManager")} options={PACKAGE_MANAGERS} value={pm} onChange={setPm} />
          )}
          {tab === "code" && files.length > 1 && (
            <RadioPills
              label={t("file")}
              options={files.map((f) => f.name)}
              value={file.name}
              onChange={(name) => setFileIndex(Math.max(0, files.findIndex((f) => f.name === name)))}
            />
          )}
        </div>

        <TabsContent value="cli" className="rounded-none">
          <div dir="ltr" className={cn(block, "flex items-center")}>
            <p
              data-testid="install-command"
              // Focusable, so a keyboard can scroll a command longer than the screen.
              tabIndex={0}
              className="min-w-0 overflow-x-auto whitespace-nowrap rounded-sm outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="hl-t select-none">$ </span>
              {command.slice(0, command.length - target.length)}
              <span className="hl-s">{target}</span>
            </p>
            <CopyButton text={command} label={t("copyCommand")} className="absolute top-3 right-3" />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-1 pb-3 text-xs text-muted-foreground">
            {byUrl ? (
              <span>{t("urlWorks")}</span>
            ) : (
              <span>
                {t.rich("firstTime", {
                  link: (chunks) => (
                    <Link href={SETUP_HREF} className="text-[var(--ink-1)] underline underline-offset-4">
                      {chunks}
                    </Link>
                  ),
                })}
              </span>
            )}
            <Label className="ms-auto text-xs font-normal text-muted-foreground">
              <Switch size="sm" checked={byUrl} onCheckedChange={setByUrl} aria-label={t("fullUrl")} />
              {t("fullUrl")}
            </Label>
          </div>
        </TabsContent>

        <TabsContent value="code" className="rounded-none">
          <p className="px-4 pb-2 font-mono text-xs text-muted-foreground" data-testid="file-target">
            {file.target}
          </p>
          <div dir="ltr" className={cn(block, "pr-5 pl-0")}>
            <CodeView lines={file.lines} className="max-h-[460px] overflow-auto pr-24 pl-5" />
            <CopyButton text={file.content} label={t("copyFile", { file: file.target })} className="absolute top-3 right-3" />
          </div>
        </TabsContent>

        <TabsContent value="prompt" className="rounded-none">
          <div dir="ltr" className={block}>
            <p aria-hidden="true" className="mb-1 text-[var(--faint)] select-none">
              # {t("pasteIn")}
            </p>
            <p data-testid="ai-prompt" className="whitespace-pre-wrap">
              <PromptText text={prompt} />
            </p>
            <CopyButton text={prompt} label={t("copyPrompt")} className="absolute top-3 right-3" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
