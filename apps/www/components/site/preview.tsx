"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { Segmented } from "@/components/home/segmented";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/dahomey/ui/tooltip";
import { CodeView } from "./code-view";
import { CopyButton } from "./copy-button";
import { DEMOS } from "./demos";
import type { CodeLine } from "./highlight";
import { Icon, type IconName } from "./item-icons";

const CodeEditor = React.lazy(() => import("./code-editor"));

type Device = "desktop" | "mobile";

export type PreviewProps = {
  /** Registry item name: picks the demo. */
  name: string;
  /** Source of the demo file, shown and edited in the Code tab. */
  source: string;
  /** The same source, highlighted on the server: shown while the editor loads. */
  lines: CodeLine[];
  /** Demo file name, e.g. button-demo.tsx. */
  file: string;
};

/** Catches runtime errors of edited code, so a typo never takes the page down. */
class DemoBoundary extends React.Component<
  { children: React.ReactNode; onError: (message: string) => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error instanceof Error ? error.message : String(error));
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Compiles the edited code (debounced); null while the code is the original. */
function useLiveComponent(code: string, source: string) {
  const [component, setComponent] = React.useState<React.ComponentType | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [version, setVersion] = React.useState(0);
  const edited = code !== source;

  React.useEffect(() => {
    if (!edited) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const { compileDemo } = await import("./live-compile");
        const compiled = await compileDemo(code);
        if (cancelled) return;
        // A function in state must be wrapped, or React would call it.
        setComponent(() => compiled);
        setVersion((v) => v + 1);
        setError(null);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, edited]);

  return {
    Live: edited ? component : null,
    error: edited ? error : null,
    version,
    setError,
    reset: () => {
      setComponent(null);
      setError(null);
    },
  };
}

function ToolButton({
  icon,
  label,
  onClick,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            onClick={onClick}
            className={cn(
              "size-[30px] text-[var(--faint)] hover:bg-surface-2 hover:text-foreground",
            )}
          />
        }
      >
        <Icon name={icon} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function Preview({ name, source, lines, file }: PreviewProps) {
  const t = useTranslations("preview");
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [device, setDevice] = React.useState<Device>("desktop");
  const [run, setRun] = React.useState(0);
  const [code, setCode] = React.useState(source);
  const [fullscreen, setFullscreen] = React.useState(false);
  const view = React.useRef<HTMLDivElement>(null);
  const { Live, error, version, setError, reset } = useLiveComponent(code, source);
  const Demo = Live ?? DEMOS[name];
  const edited = code !== source;

  React.useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === view.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void view.current?.requestFullscreen?.().catch(() => {});
  }

  function restore() {
    setCode(source);
    reset();
    setRun((n) => n + 1);
  }

  const canvas = (compact: boolean) => (
    <div
      className={cn(
        "dh-canvas relative mx-2 mb-2 grid place-items-center overflow-auto rounded-[10px] bg-surface-2 px-6 py-10",
        compact ? "min-h-[280px]" : "min-h-[380px]",
      )}
    >
      <div
        data-testid="preview-stage"
        data-device={device}
        className={cn(
          "grid w-full place-items-center",
          device === "mobile" && "dh-frame-mobile min-h-[300px] rounded-[18px] bg-background px-4 py-8",
        )}
      >
        {Demo && (
          <DemoBoundary key={`${run}-${Live ? version : "static"}`} onError={setError}>
            <Demo />
          </DemoBoundary>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="absolute inset-x-3 bottom-3 rounded-md bg-[color-mix(in_srgb,var(--destructive)_14%,var(--surface-1))] px-3 py-2 font-mono text-xs text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]"
        >
          {error}
        </p>
      )}
    </div>
  );

  return (
    <TooltipProvider>
      <div ref={view} className="dh-view mt-[26px] overflow-hidden rounded-[14px] bg-surface-1">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "preview" | "code")}>
          <div className="flex items-center gap-1 p-2">
            <TabsList className="dh-seg-tabs dh-card-tabs" aria-label={t("display")}>
              <TabsTrigger value="preview">{t("preview")}</TabsTrigger>
              <TabsTrigger value="code">
                {t("code")}
                {edited && <span aria-label={t("edited")} className="size-1.5 rounded-full bg-primary" />}
              </TabsTrigger>
            </TabsList>
            <span className="ms-auto" />
            <Segmented
              label={t("device")}
              value={device}
              onChange={setDevice}
              className="me-1 [&>button]:h-6 [&>button]:w-7 [&>button]:flex-none [&>button]:px-0"
              options={[
                { value: "desktop", label: <Icon name="desktop" />, ariaLabel: t("desktop"), title: t("desktop") },
                { value: "mobile", label: <Icon name="mobile" />, ariaLabel: t("mobile"), title: t("mobile") },
              ]}
            />
            <ToolButton icon="replay" label={t("replay")} onClick={() => setRun((n) => n + 1)} />
            <ToolButton
              icon={fullscreen ? "shrink" : "expand"}
              label={fullscreen ? t("exitFullscreen") : t("fullscreen")}
              onClick={toggleFullscreen}
            />
          </div>

          <TabsContent value="preview" className="rounded-none">
            {canvas(false)}
          </TabsContent>

          <TabsContent value="code" className="rounded-none">
            {canvas(true)}
            <div className="mx-2 mb-2 overflow-hidden rounded-[10px] bg-surface-2">
              <div className="flex items-center gap-2 py-2 pe-2 ps-4">
                <Icon name="file" className="size-3.5 text-[var(--faint)]" />
                <span className="font-mono text-xs text-muted-foreground">{file}</span>
                <span className="hidden text-xs text-[var(--faint)] sm:inline">· {t("editHint")}</span>
                <span className="ms-auto" />
                <Button
                  variant="soft"
                  size="sm"
                  onClick={restore}
                  disabled={!edited}
                  className="h-[30px] gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Icon name="reset" className="size-3.5" />
                  {t("reset")}
                </Button>
                <CopyButton text={code} label={t("copyDemo")} />
              </div>
              <React.Suspense fallback={<CodeView lines={lines} className="max-h-[440px] overflow-auto py-4 pl-[46px]" />}>
                <CodeEditor value={code} onChange={setCode} label={t("demoCode", { file })} />
              </React.Suspense>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </TooltipProvider>
  );
}
