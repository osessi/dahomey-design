/*
 * The application shell: a sidebar, a top bar and the workspace that takes everything else.
 *
 * The sidebar is 248 px with names, or a 60 px rail of glyphs with tooltips; the choice is the
 * person's, toggled by the top-bar button or ⌘/Ctrl + B, and kept (controlled, or in
 * localStorage under `storageKey`). The width eases in 200 ms, not at all under reduced motion.
 * Narrower than `mobileBelow` (the shell's own width, so it also works inside a panel), the
 * sidebar becomes a drawer opened by the same button; it closes when a link inside it is
 * followed and when `pathname` changes, since the shell outlives the navigation.
 *
 * Zones of the sidebar, top to bottom: `brand` (the workspace), `search`, `navigation`
 * (scrolls on a short screen), `footer` (the signed-in person). The shell owns the layout
 * only: what the sidebar lists and what the top bar shows are props.
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import * as React from "react";
import { cn } from "@/lib/utils";
import { RailCollapsedContext } from "@/components/dahomey/app/nav-rail";
import { Avatar, FOCUS, ICON_BUTTON, Icon, POPUP, Rosette, useControllableState, useWidth } from "@/components/dahomey/app/app-ui";

type ShellState = { collapsed: boolean; mobile: boolean; drawerOpen: boolean; toggle: () => void; closeDrawer: () => void };
const ShellContext = React.createContext<ShellState>({ collapsed: false, mobile: false, drawerOpen: false, toggle: () => {}, closeDrawer: () => {} });

/** The shell's state, for a slot that needs it (a footer that hides its text on the rail). */
export const useAppShell = () => React.useContext(ShellContext);

export type AppShellLabels = { expand: string; collapse: string; open: string; close: string; navigation: string };
const LABELS: AppShellLabels = { expand: "Déplier le menu", collapse: "Replier le menu", open: "Ouvrir le menu", close: "Fermer le menu", navigation: "Navigation" };

export type AppShellProps = {
  /** Top of the sidebar: the workspace or product. */
  brand: React.ReactNode;
  /** Under the brand: a search trigger. */
  search?: React.ReactNode;
  /** The navigation: one or more `NavRail`. */
  navigation: React.ReactNode;
  /** Bottom of the sidebar: the signed-in person. */
  footer?: React.ReactNode;
  /** The top bar, right of the menu button: a title or breadcrumb on the left, actions on the right. */
  topbar?: React.ReactNode;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Keeps the choice in localStorage under this key. */
  storageKey?: string;
  /** The current path: the mobile drawer closes when it changes. */
  pathname?: string;
  /** Below this width of the shell, in px, the sidebar becomes a drawer. */
  mobileBelow?: number;
  /** ⌘/Ctrl + B toggles the sidebar. */
  shortcut?: boolean;
  labels?: Partial<AppShellLabels>;
  /** Set inside a page (a preview, a demo): the workspace is then not the page's main landmark. */
  contained?: boolean;
  /** The shell's height: the full screen by default; give a height to set it in a page. */
  className?: string;
  children: React.ReactNode;
};

export function AppShell({
  brand,
  search,
  navigation,
  footer,
  topbar,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  storageKey,
  pathname,
  mobileBelow = 768,
  shortcut = true,
  labels: labelsProp,
  contained = false,
  className,
  children,
}: AppShellProps) {
  const WorkspaceTag = contained ? "div" : "main";
  const labels = { ...LABELS, ...labelsProp };
  const [collapsed, setCollapsed] = useControllableState(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [rootRef, width] = useWidth<HTMLDivElement>();
  const mobile = width > 0 && width < mobileBelow;
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  // The stored choice is read after the first paint, so the server and the client agree.
  React.useEffect(() => {
    if (!storageKey || collapsedProp !== undefined) return;
    const stored = window.localStorage.getItem(storageKey);
    if (stored === "collapsed" || stored === "expanded") setCollapsed(stored === "collapsed");
    // Only on mount: the stored value seeds the state once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const toggle = React.useCallback(() => {
    if (mobile) {
      setDrawerOpen((o) => !o);
      return;
    }
    const next = !collapsed;
    setCollapsed(next);
    if (storageKey) window.localStorage.setItem(storageKey, next ? "collapsed" : "expanded");
  }, [mobile, collapsed, setCollapsed, storageKey]);

  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "b" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, toggle]);

  // A new page closes the drawer.
  const [seenPath, setSeenPath] = React.useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    if (drawerOpen) setDrawerOpen(false);
  }
  const wide = !mobile && drawerOpen;
  if (wide) setDrawerOpen(false);

  const closeOnLink = (e: React.MouseEvent) => {
    const link = (e.target as Element).closest("a[href]");
    if (link && !link.closest("[aria-haspopup]")) setDrawerOpen(false);
  };

  const sidebar = (rail: boolean) => (
    <RailCollapsedContext.Provider value={rail}>
      <div className="flex h-full min-h-0 flex-col [--rail-bg:var(--surface-1)]" data-slot="sidebar">
        <div className={cn("flex h-14 shrink-0 items-center", rail ? "justify-center px-2" : "px-3")}>{brand}</div>
        {search && <div className={cn("shrink-0 pb-2", rail ? "flex justify-center px-2" : "px-3")}>{search}</div>}
        <div className={cn("flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto pt-2 pb-3 [scrollbar-width:thin]", rail ? "items-center px-2" : "px-3")}>{navigation}</div>
        {footer && <div className={cn("shrink-0 p-2", rail && "flex justify-center")}>{footer}</div>}
      </div>
    </RailCollapsedContext.Provider>
  );

  const toggleLabel = mobile ? (drawerOpen ? labels.close : labels.open) : collapsed ? labels.expand : labels.collapse;

  return (
    <ShellContext.Provider value={{ collapsed: !mobile && collapsed, mobile, drawerOpen, toggle, closeDrawer: () => setDrawerOpen(false) }}>
      <div ref={rootRef} data-slot="app-shell" data-mobile={mobile || undefined} className={cn("relative flex h-dvh min-h-0 w-full overflow-hidden bg-background text-foreground", className)}>
        {!mobile && (
          <aside
            aria-label={labels.navigation}
            data-state={collapsed ? "collapsed" : "expanded"}
            className={cn("h-full shrink-0 bg-surface-1 transition-[width] duration-200 ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none", collapsed ? "w-[60px]" : "w-[248px]")}
          >
            {sidebar(collapsed)}
          </aside>
        )}
        {mobile && (
          <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/45 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
              <Dialog.Popup className="fixed inset-y-0 left-0 z-50 w-[min(288px,86vw)] bg-surface-1 shadow-[16px_0_40px_-20px_rgb(0_0_0/0.5)] outline-none transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] data-ending-style:-translate-x-full data-starting-style:-translate-x-full motion-reduce:transition-none">
                <Dialog.Title className="sr-only">{labels.navigation}</Dialog.Title>
                {/* Delegation only: the links inside are the interactive elements. */}
                <div className="h-full" onClickCapture={closeOnLink}>
                  {sidebar(false)}
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 bg-background px-3 md:px-4" data-slot="topbar">
            <button type="button" aria-label={toggleLabel} aria-expanded={mobile ? drawerOpen : !collapsed} aria-keyshortcuts={shortcut ? "Meta+B Control+B" : undefined} title={toggleLabel} onClick={toggle} className={ICON_BUTTON}>
              {mobile ? <Icon.menu /> : <Icon.sidebar />}
            </button>
            <span aria-hidden="true" className="h-4 w-px bg-surface-3" />
            <div className="flex min-w-0 flex-1 items-center gap-2">{topbar}</div>
          </header>
          <WorkspaceTag className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]" data-slot="workspace">
            {children}
          </WorkspaceTag>
        </div>
      </div>
    </ShellContext.Provider>
  );
}

/* ------------------------------------------------------------ brand */

export type Workspace = { id: string; name: string; detail?: string; mark?: React.ReactNode };

/**
 * The workspace block at the top of the sidebar: its mark, name and detail. With several
 * workspaces it opens a menu to switch, the current one marked by the rosette.
 */
export function ShellWorkspace({ workspaces, value, onValueChange, label = "Changer d'espace" }: { workspaces: Workspace[]; value: string; onValueChange?: (id: string) => void; label?: string }) {
  const { collapsed } = useAppShell();
  const current = workspaces.find((w) => w.id === value) ?? workspaces[0];
  const mark = (w: Workspace, size = 28) => (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-md bg-primary text-[13px] font-semibold text-primary-foreground" style={{ width: size, height: size }}>
      {w.mark ?? w.name.slice(0, 1).toUpperCase()}
    </span>
  );
  if (!current) return null;
  const inner = (
    <>
      {mark(current)}
      {!collapsed && (
        <>
          <span className="grid min-w-0 flex-1 text-left leading-tight">
            <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">{current.name}</span>
            {current.detail && <span className="truncate text-[11.5px] text-muted-foreground">{current.detail}</span>}
          </span>
          {workspaces.length > 1 && <Icon.chevronsUpDown className="size-3.5 text-muted-foreground" />}
        </>
      )}
    </>
  );
  const box = cn("flex h-10 w-full min-w-0 items-center gap-2.5 rounded-lg px-1.5", collapsed && "w-10 justify-center px-0");
  if (workspaces.length < 2) return <div className={box}>{inner}</div>;
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={collapsed ? `${label} : ${current.name}` : undefined} className={cn(box, FOCUS, "cursor-pointer transition-colors hover:bg-surface-2 data-popup-open:bg-surface-2")}>
        {inner}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className={cn(POPUP, "w-64 p-1.5")}>
            <p className="px-2 pt-1 pb-1.5 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{label}</p>
            <Menu.RadioGroup value={current.id} onValueChange={(v) => onValueChange?.(String(v))}>
              {workspaces.map((w) => (
                <Menu.RadioItem key={w.id} value={w.id} closeOnClick className="flex h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 outline-none select-none data-highlighted:bg-surface-2">
                  {mark(w, 26)}
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate text-[13px] font-medium">{w.name}</span>
                    {w.detail && <span className="truncate text-[11.5px] text-muted-foreground">{w.detail}</span>}
                  </span>
                  <Menu.RadioItemIndicator keepMounted={false}>
                    <Rosette size={16} />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

/* ------------------------------------------------------------ user */

export type ShellMenuItem = { id: string; label: string; icon?: React.ReactNode; onSelect?: () => void; href?: string; danger?: boolean; separatorBefore?: boolean };

/** The signed-in person at the foot of the sidebar, opening a menu of account actions. */
export function ShellUser({ name, email, avatar, items, label = "Compte" }: { name: string; email?: string; avatar?: string; items: ShellMenuItem[]; label?: string }) {
  const { collapsed } = useAppShell();
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={collapsed ? `${label} : ${name}` : undefined}
        className={cn("flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 transition-colors hover:bg-surface-2 data-popup-open:bg-surface-2", FOCUS, collapsed && "w-10 justify-center px-0")}
      >
        <Avatar name={name} src={avatar} size={28} />
        {!collapsed && (
          <>
            <span className="grid min-w-0 flex-1 text-left leading-tight">
              <span className="truncate text-[13px] font-medium">{name}</span>
              {email && <span className="truncate text-[11.5px] text-muted-foreground">{email}</span>}
            </span>
            <Icon.chevronsUpDown className="size-3.5 text-muted-foreground" />
          </>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" align="start" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className={cn(POPUP, "w-60 p-1.5")}>
            <div className="flex items-center gap-2.5 px-2 pt-1 pb-2">
              <Avatar name={name} src={avatar} size={32} />
              <span className="grid min-w-0 leading-tight">
                <span className="truncate text-[13px] font-medium">{name}</span>
                {email && <span className="truncate text-[11.5px] text-muted-foreground">{email}</span>}
              </span>
            </div>
            {items.map((item) => (
              <React.Fragment key={item.id}>
                {item.separatorBefore && <Menu.Separator className="mx-1 my-1 h-px bg-surface-3" />}
                <Menu.Item
                  onClick={item.onSelect}
                  render={item.href ? <a href={item.href} /> : undefined}
                  className={cn(
                    "flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] outline-none select-none data-highlighted:bg-surface-2 [&_svg]:size-4 [&_svg]:text-muted-foreground",
                    item.danger && "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)] [&_svg]:text-current",
                  )}
                >
                  {item.icon}
                  {item.label}
                </Menu.Item>
              </React.Fragment>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
