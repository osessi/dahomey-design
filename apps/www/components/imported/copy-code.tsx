"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { itemUrl } from "@/lib/site/install";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Icon } from "@/components/site/item-icons";
import { VerifiedBadge } from "@/components/site/verified-badge";

/** The code of an item's files, as the registry serves them, fetched on click (the grid ships no source). */
async function itemCode(name: string): Promise<string> {
  const res = await fetch(itemUrl(name).replace(/^https?:\/\/[^/]+/, ""));
  if (!res.ok) throw new Error(String(res.status));
  const json = (await res.json()) as { files: { target?: string; path: string; content: string }[] };
  const code = json.files.filter((f) => !/\.css$/.test(f.path));
  return (code.length ? code : json.files).map((f) => f.content).join("\n\n");
}

/** « Code » in a catalogue card: copies the item's source, the same look as the site's copy button. */
export function CopyCode({ name, title, compact = false }: { name: string; title: string; compact?: boolean }) {
  const t = useTranslations("copy");
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      // A ClipboardItem built from a promise keeps the click's permission while the code loads (Safari).
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
        const blob = itemCode(name).then((text) => new Blob([text], { type: "text/plain" }));
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      } else await navigator.clipboard.writeText(await itemCode(name));
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard refused or the item could not load: the item page still shows the code.
    }
  }

  return (
    <>
      <Button
        variant="soft"
        size="sm"
        onClick={copy}
        aria-label={copied ? t("copied") : t("codeOf", { title })}
        className={cn("h-[30px] gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground", copied && "text-foreground")}
      >
        {copied ? <VerifiedBadge size={14} /> : <Icon name="code" className="size-3.5" />}
        <span className={cn(compact && "max-sm:sr-only")}>{copied ? t("copied") : t("code")}</span>
      </Button>
      <span className="sr-only" role="status">
        {copied ? t("copiedToClipboard") : ""}
      </span>
    </>
  );
}
