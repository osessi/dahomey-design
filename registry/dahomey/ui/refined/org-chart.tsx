"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { addChild, flattenOrg, parentOf, removeNode, updateNode, type OrgNode } from "@/components/dahomey/refined/kit-core";
import { FOCUS, Initials } from "@/components/dahomey/refined/refined-ui";

export type OrgKind = {
  id: string;
  label: string;
  tone: "primary" | "brand-2" | "brand-3" | "neutral";
};

const TEXT = {
  fr: {
    chart: "Organigramme",
    add: "Ajouter un poste rattaché",
    edit: "Modifier",
    remove: "Retirer",
    save: "Enregistrer",
    cancel: "Annuler",
    name: "Nom",
    role: "Poste",
    kind: "Type de poste",
    newName: "Nouveau poste",
    newRole: "À pourvoir",
    reports: (n: number) => `${n} rattaché${n > 1 ? "s" : ""}`,
    hint: "Flèches pour se déplacer, Entrée pour modifier, Inser ou + pour ajouter, Suppr pour retirer.",
    removed: (n: string) => `${n} retiré ; ses rattachés remontent d'un niveau.`,
    added: (n: string) => `Poste ajouté sous ${n}.`,
    legend: "Types de poste",
    readOnly: "Lecture seule",
  },
  en: {
    chart: "Org chart",
    add: "Add a report",
    edit: "Edit",
    remove: "Remove",
    save: "Save",
    cancel: "Cancel",
    name: "Name",
    role: "Role",
    kind: "Role type",
    newName: "New role",
    newRole: "Open",
    reports: (n: number) => `${n} report${n > 1 ? "s" : ""}`,
    hint: "Arrows to move, Enter to edit, Insert or + to add, Delete to remove.",
    removed: (n: string) => `${n} removed; their reports move up a level.`,
    added: (n: string) => `Role added under ${n}.`,
    legend: "Role types",
    readOnly: "Read only",
  },
};

const toneVar = (tone: OrgKind["tone"]) => (tone === "neutral" ? "var(--muted-foreground)" : `var(--${tone})`);

type Ctx = {
  t: (typeof TEXT)["fr"];
  tree: OrgNode;
  kinds: OrgKind[];
  editable: boolean;
  focus: string;
  editing: string | null;
  uid: string;
  hintId: string;
  register: (id: string, el: HTMLElement | null) => void;
  go: (id: string | undefined) => void;
  setFocus: (id: string) => void;
  setEditing: (id: string | null) => void;
  commit: (tree: OrgNode) => void;
  add: (parentId: string) => void;
  remove: (id: string) => void;
  onKey: (e: React.KeyboardEvent, node: OrgNode) => void;
};

const OrgContext = React.createContext<Ctx | null>(null);
const useOrg = () => React.useContext(OrgContext)!;
const LINE = "bg-[color-mix(in_srgb,var(--foreground)_20%,transparent)]";
const FIELD =
  "h-7 rounded-md bg-[var(--surface-1,var(--card))] px-2 text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] outline-none focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)]";

/** A fresh id for a new card, unique in the tree. */
function freshId(tree: OrgNode): string {
  const ids = new Set(flattenOrg(tree).map((n) => n.id));
  let n = ids.size;
  while (ids.has(`new-${n}`)) n++;
  return `new-${n}`;
}

function OrgCard({ node }: { node: OrgNode }) {
  const { t, tree, kinds, editable, editing, uid, setEditing, commit, go, add, remove } = useOrg();
  const kind = kinds.find((k) => k.id === node.kind);
  const reports = node.children?.length ?? 0;
  const close = () => {
    setEditing(null);
    go(node.id);
  };
  return (
    <div className="relative w-[196px] rounded-lg bg-[var(--surface-1,var(--card))] text-left shadow-[0_10px_24px_-18px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_11%,transparent)]">
      {editing === node.id ? (
        <form
          className="grid gap-1.5 p-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            commit(
              updateNode(tree, node.id, (n) => ({
                ...n,
                name: String(data.get("name") || n.name),
                role: String(data.get("role") || n.role),
                kind: String(data.get("kind") || n.kind),
              })),
            );
            close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
        >
          <input name="name" aria-label={t.name} defaultValue={node.name} autoFocus onFocus={(e) => e.currentTarget.select()} className={cn(FIELD, "font-medium")} />
          <input name="role" aria-label={t.role} defaultValue={node.role} className={FIELD} />
          <select name="kind" aria-label={t.kind} defaultValue={node.kind} className={FIELD}>
            {kinds.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
          <span className="mt-0.5 flex justify-end gap-1">
            <button type="button" onClick={close} className={cn("h-7 rounded-md px-2 text-[11.5px] text-muted-foreground hover:text-foreground", FOCUS)}>
              {t.cancel}
            </button>
            <button type="submit" className={cn("h-7 rounded-md bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground", FOCUS)}>
              {t.save}
            </button>
          </span>
        </form>
      ) : (
        <>
          <div className="flex items-center gap-2.5 p-2.5">
            <Initials name={node.name} size={30} />
            <p id={`${uid}-${node.id}`} className="min-w-0 flex-1 truncate text-[12.5px] font-semibold tracking-[-0.01em]">
              {node.name}
              <span className="sr-only">,</span> <span className="block truncate text-[11.5px] font-normal tracking-normal text-muted-foreground">{node.role}</span>
            </p>
          </div>{" "}
          <div className="flex items-center gap-2 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-2.5 py-1.5">
            {kind ? (
              <span className="flex min-w-0 items-center gap-1.5 font-mono text-[9.5px] tracking-[0.08em] text-muted-foreground uppercase">
                <span className="size-1.5 shrink-0 rotate-45" style={{ backgroundColor: toneVar(kind.tone) }} />
                <span id={`${uid}-${node.id}-kind`} className="truncate">
                  {kind.label}
                </span>
              </span>
            ) : null}{" "}
            {reports ? <span id={`${uid}-${node.id}-reports`} className="ml-auto shrink-0 font-mono text-[9.5px] text-muted-foreground">{t.reports(reports)}</span> : null}
          </div>
          {editable ? (
            // Pointer shortcuts; the keyboard has Enter, Insert and Delete on the card itself.
            <div
              aria-hidden="true"
              className="absolute -top-2.5 right-1.5 flex gap-0.5 opacity-0 transition-opacity group-focus-within/node:opacity-100 group-hover/node:opacity-100 motion-reduce:transition-none"
            >
              {[
                { label: t.edit, d: "M3 13l.6-2.6L10.5 3.5l2 2-6.9 6.9zM9 5l2 2", on: () => setEditing(node.id) },
                { label: t.add, d: "M8 3.5v9M3.5 8h9", on: () => add(node.id) },
                ...(node.id !== tree.id ? [{ label: t.remove, d: "M4.5 4.5l7 7M11.5 4.5l-7 7", on: () => remove(node.id) }] : []),
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  tabIndex={-1}
                  title={b.label}
                  onClick={(e) => {
                    e.stopPropagation();
                    b.on();
                  }}
                  className="grid size-6 place-items-center rounded-md bg-[var(--surface-1,var(--card))] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_16%,transparent)] hover:text-foreground"
                >
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={b.d} />
                  </svg>
                </button>
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function OrgBranch({ node, level, pos, size }: { node: OrgNode; level: number; pos: number; size: number }) {
  const { focus, editing, editable, kinds, uid, hintId, register, onKey, setFocus, go } = useOrg();
  const kids = node.children ?? [];
  return (
    // The item is the card alone; its reports follow it in their own group (the level says the depth).
    <div role="none" className="flex flex-col items-center">
      <div
        role="treeitem"
        aria-level={level}
        aria-posinset={pos}
        aria-setsize={size}
        aria-expanded={kids.length ? true : undefined}
        aria-selected={focus === node.id}
        aria-labelledby={["", ...(kinds.some((k) => k.id === node.kind) ? ["-kind"] : []), ...(kids.length ? ["-reports"] : [])].map((part) => `${uid}-${node.id}${part}`).join(" ")}
        aria-describedby={editable ? hintId : undefined}
        tabIndex={focus === node.id && editing !== node.id ? 0 : -1}
        ref={(el) => register(node.id, el)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget) onKey(e, node);
        }}
        onFocus={(e) => {
          if (e.target === e.currentTarget) setFocus(node.id);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (editing !== node.id) go(node.id);
        }}
        className="group/node relative rounded-lg outline-none [&:focus-visible>div:first-child]:ring-2 [&:focus-visible>div:first-child]:ring-ring [&:focus-visible>div:first-child]:ring-offset-2 [&:focus-visible>div:first-child]:ring-offset-[var(--surface-2,var(--muted))]"
      >
        <OrgCard node={node} />
      </div>
      {kids.length ? (
        <>
          <span aria-hidden="true" className={cn("h-5 w-px", LINE)} />
          <div role="group" className="relative flex items-start gap-4">
            {kids.map((c, i) => (
              <div key={c.id} role="none" className="relative flex flex-col items-center pt-5">
                {/* The elbow: half a bar each side, none past the first and last child. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-0 h-px",
                    LINE,
                    i === 0 ? "left-1/2" : "-left-2",
                    i === kids.length - 1 ? "right-1/2" : "-right-2",
                    kids.length === 1 && "hidden",
                  )}
                />
                <span aria-hidden="true" className={cn("absolute top-0 left-1/2 h-5 w-px", LINE)} />
                <OrgBranch node={c} level={level + 1} pos={i + 1} size={kids.length} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/**
 * An editable org chart: people as cards in a top-down tree joined by hairlines, each card
 * marked with its role type (a colour and a word, from the theme). It is a tree widget: arrows
 * move (down to the first report, up to the manager, left and right between colleagues), Enter
 * edits the card in place (name, role, type), Insert or + adds a report, Delete removes the
 * person (their reports move up). Changes go out through `onChange`; with `editable={false}` it
 * only reads. Wide charts scroll sideways.
 */
export function OrgChart({
  value,
  defaultValue,
  onChange,
  kinds,
  editable = true,
  locale = "fr",
  className,
}: {
  value?: OrgNode;
  defaultValue?: OrgNode;
  onChange?: (tree: OrgNode) => void;
  kinds: OrgKind[];
  editable?: boolean;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [inner, setInner] = React.useState<OrgNode>(() => (value ?? defaultValue)!);
  const tree = value ?? inner;
  const [focus, setFocus] = React.useState(tree.id);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const nodes = React.useRef(new Map<string, HTMLElement>());
  const scroller = React.useRef<HTMLDivElement>(null);
  // A chart wider than its frame opens centred on the top of the tree.
  React.useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);
  const uid = React.useId();
  const hintId = `${uid}-hint`;

  const commit = (next: OrgNode) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const go = (id: string | undefined) => {
    if (!id) return;
    setFocus(id);
    requestAnimationFrame(() => nodes.current.get(id)?.focus());
  };
  const nameOf = (id: string) => flattenOrg(tree).find((n) => n.id === id)?.name ?? "";
  const add = (parentId: string) => {
    const id = freshId(tree);
    commit(addChild(tree, parentId, { id, name: t.newName, role: t.newRole, kind: kinds[kinds.length - 1]?.id }));
    setAnnounce(t.added(nameOf(parentId)));
    setEditing(id);
    setFocus(id);
  };
  const remove = (id: string) => {
    const parent = parentOf(tree, id);
    if (!parent) return;
    setAnnounce(t.removed(nameOf(id)));
    commit(removeNode(tree, id));
    go(parent.id);
  };
  const onKey = (e: React.KeyboardEvent, node: OrgNode) => {
    if (editing) return;
    const parent = parentOf(tree, node.id);
    const siblings = parent?.children ?? [node];
    const at = siblings.findIndex((s) => s.id === node.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => go(node.children?.[0]?.id),
      ArrowUp: () => go(parent?.id),
      ArrowRight: () => go(siblings[at + 1]?.id),
      ArrowLeft: () => go(siblings[at - 1]?.id),
      Home: () => go(tree.id),
      Enter: () => editable && setEditing(node.id),
      F2: () => editable && setEditing(node.id),
      Insert: () => editable && add(node.id),
      "+": () => editable && add(node.id),
      Delete: () => editable && remove(node.id),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    e.stopPropagation();
    run();
  };
  const register = (id: string, el: HTMLElement | null) => {
    if (el) nodes.current.set(id, el);
    else nodes.current.delete(id);
  };

  const ctx: Ctx = { t, tree, kinds, editable, focus, editing, uid, hintId, register, go, setFocus, setEditing, commit, add, remove, onKey };

  return (
    <OrgContext.Provider value={ctx}>
      <div className={cn("grid gap-3 text-foreground", className)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ul aria-label={t.legend} className="flex flex-wrap gap-x-4 gap-y-1.5">
            {kinds.map((k) => (
              <li key={k.id} className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <span aria-hidden="true" className="size-2 rotate-45" style={{ backgroundColor: toneVar(k.tone) }} />
                {k.label}
              </li>
            ))}
          </ul>
          <p id={hintId} className="font-mono text-[10.5px] text-muted-foreground">
            {editable ? t.hint : t.readOnly}
          </p>
        </div>
        <div ref={scroller} className="overflow-x-auto rounded-xl bg-[var(--surface-2,var(--muted))] p-6 [scrollbar-width:thin]">
          <div role="tree" aria-label={t.chart} className="mx-auto flex w-max min-w-full justify-center pt-2">
            <OrgBranch node={tree} level={1} pos={1} size={1} />
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </OrgContext.Provider>
  );
}
