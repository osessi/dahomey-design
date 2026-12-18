/*
 * A grouped list of issues. Group by status, priority or assignee; fold a group; change a
 * status, a priority or an assignee in place from its menu; add an issue at the foot of any
 * group (it takes that group's value). A search narrows the list, accents ignored. Up and down
 * arrows move between issues; every change is announced. Narrow containers drop the labels
 * and due dates, never the controls.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { dueState, fold, formatDay, groupBy, makeId, PRIORITIES, todayIso, type IssuePriority, type WorkLocale } from "@/components/dahomey/work/work-core";
import { Avatar, FIELD, FOCUS, GHOST, ICON_BUTTON, Icon, ink, LiveRegion, PickMenu, PriorityIcon, Segmented, StatusIcon, useControllableState, type StatusKind } from "@/components/dahomey/work/work-ui";

export type IssueStatus = { id: string; label: string; kind: StatusKind; color?: string };
export type IssuePerson = { id: string; name: string; avatar?: string };
export type Issue = {
  id: string;
  /** A short reference shown in mono (« DAH-12 »). */
  ref?: string;
  title: string;
  status: string;
  priority: IssuePriority;
  /** A person id. */
  assignee?: string | null;
  /** YYYY-MM-DD. */
  due?: string;
  labels?: { label: string; color?: string }[];
};
export type IssueGrouping = "status" | "priority" | "assignee";

export type IssueListLabels = {
  list: string;
  search: string;
  groupBy: string;
  groupings: Record<IssueGrouping, string>;
  priorities: Record<IssuePriority, string>;
  unassigned: string;
  status: (issue: string) => string;
  priority: (issue: string) => string;
  assignee: (issue: string) => string;
  cancel: string;
  add: (group: string) => string;
  addPlaceholder: string;
  empty: string;
  noMatch: string;
  due: Record<"overdue" | "today" | "soon" | "later", string>;
  announce: { status: (i: string, v: string) => string; priority: (i: string, v: string) => string; assignee: (i: string, v: string) => string; added: (i: string, g: string) => string };
};

const LABELS: Record<WorkLocale, IssueListLabels> = {
  fr: {
    list: "Tickets",
    search: "Filtrer les tickets",
    groupBy: "Grouper par",
    groupings: { status: "État", priority: "Priorité", assignee: "Responsable" },
    priorities: { urgent: "Urgente", high: "Haute", medium: "Moyenne", low: "Basse", none: "Sans priorité" },
    unassigned: "Sans responsable",
    status: (i) => `État de « ${i} »`,
    priority: (i) => `Priorité de « ${i} »`,
    assignee: (i) => `Responsable de « ${i} »`,
    cancel: "Annuler",
    add: (g) => `Ajouter un ticket dans « ${g} »`,
    addPlaceholder: "Titre du ticket, puis Entrée",
    empty: "Rien ici pour l'instant.",
    noMatch: "Aucun ticket ne correspond à ce filtre.",
    due: { overdue: "en retard", today: "aujourd'hui", soon: "bientôt", later: "" },
    announce: {
      status: (i, v) => `« ${i} » passe à ${v}.`,
      priority: (i, v) => `Priorité de « ${i} » : ${v}.`,
      assignee: (i, v) => `« ${i} » confié à ${v}.`,
      added: (i, g) => `« ${i} » ajouté dans ${g}.`,
    },
  },
  en: {
    list: "Issues",
    search: "Filter issues",
    groupBy: "Group by",
    groupings: { status: "Status", priority: "Priority", assignee: "Assignee" },
    priorities: { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" },
    unassigned: "Unassigned",
    status: (i) => `Status of “${i}”`,
    priority: (i) => `Priority of “${i}”`,
    assignee: (i) => `Assignee of “${i}”`,
    cancel: "Cancel",
    add: (g) => `Add an issue to “${g}”`,
    addPlaceholder: "Issue title, then Enter",
    empty: "Nothing here yet.",
    noMatch: "No issue matches this filter.",
    due: { overdue: "overdue", today: "today", soon: "soon", later: "" },
    announce: {
      status: (i, v) => `“${i}” moved to ${v}.`,
      priority: (i, v) => `Priority of “${i}”: ${v}.`,
      assignee: (i, v) => `“${i}” assigned to ${v}.`,
      added: (i, g) => `Added “${i}” to ${g}.`,
    },
  },
};

export type IssueListProps = {
  statuses: IssueStatus[];
  people?: IssuePerson[];
  issues?: Issue[];
  defaultIssues?: Issue[];
  onIssuesChange?: (issues: Issue[]) => void;
  grouping?: IssueGrouping;
  defaultGrouping?: IssueGrouping;
  onGroupingChange?: (grouping: IssueGrouping) => void;
  /** Opens an issue (its title is a button). */
  onOpen?: (issue: Issue) => void;
  /** Builds the issue a quick add creates; return null to refuse. Without it, one is made with the group's value. */
  onCreate?: (draft: Omit<Issue, "id">) => Issue | null | void;
  /** Hide the search and the grouping switch. */
  toolbar?: boolean;
  today?: string;
  locale?: WorkLocale;
  labels?: Partial<IssueListLabels>;
  className?: string;
};

const UNASSIGNED = "__none";

export function IssueList({
  statuses,
  people = [],
  issues: issuesProp,
  defaultIssues = [],
  onIssuesChange,
  grouping: groupingProp,
  defaultGrouping = "status",
  onGroupingChange,
  onOpen,
  onCreate,
  toolbar = true,
  today: todayProp,
  locale = "fr",
  labels: labelsProp,
  className,
}: IssueListProps) {
  const labels = { ...LABELS[locale], ...labelsProp, announce: { ...LABELS[locale].announce, ...labelsProp?.announce } };
  const [issues, setIssues] = useControllableState(issuesProp, defaultIssues, onIssuesChange);
  const [grouping, setGrouping] = useControllableState(groupingProp, defaultGrouping, onGroupingChange);
  const [query, setQuery] = React.useState("");
  const [folded, setFolded] = React.useState<string[]>([]);
  const [adding, setAdding] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  const listRef = React.useRef<HTMLDivElement>(null);
  const today = todayProp ?? todayIso();

  const statusOf = (id: string) => statuses.find((s) => s.id === id);
  const personOf = (id?: string | null) => people.find((p) => p.id === id);
  const q = fold(query.trim());
  const visible = q ? issues.filter((i) => fold(`${i.ref ?? ""} ${i.title}`).includes(q)) : issues;

  const groups =
    grouping === "status"
      ? groupBy(visible, (i) => i.status, statuses.map((s) => s.id)).map((g) => ({ ...g, label: statusOf(g.id)?.label ?? g.id, icon: <StatusIcon kind={statusOf(g.id)?.kind ?? "todo"} color={statusOf(g.id)?.color} /> }))
      : grouping === "priority"
        ? groupBy(visible, (i) => i.priority, PRIORITIES).map((g) => ({ ...g, label: labels.priorities[g.id as IssuePriority], icon: <PriorityIcon priority={g.id as IssuePriority} /> }))
        : groupBy(visible, (i) => i.assignee ?? UNASSIGNED, [...people.map((p) => p.id), UNASSIGNED]).map((g) => ({
            ...g,
            label: personOf(g.id)?.name ?? labels.unassigned,
            icon: personOf(g.id) ? <Avatar name={personOf(g.id)!.name} src={personOf(g.id)!.avatar} size={16} /> : <Icon.user className="size-3.5 text-muted-foreground" />,
          }));

  const update = (id: string, patch: Partial<Issue>, say: string) => {
    setIssues((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    setMessage(say);
  };

  const create = (groupId: string, title: string) => {
    const base: Omit<Issue, "id"> = {
      title,
      status: statuses.find((s) => s.kind === "todo")?.id ?? statuses[0]?.id ?? "",
      priority: "none",
      assignee: null,
    };
    if (grouping === "status") base.status = groupId;
    else if (grouping === "priority") base.priority = groupId as IssuePriority;
    else base.assignee = groupId === UNASSIGNED ? null : groupId;
    const made = onCreate ? onCreate(base) : { ...base, id: makeId("issue") };
    if (!made) return;
    setIssues((prev) => [...prev, made]);
    setMessage(labels.announce.added(title, groups.find((g) => g.id === groupId)?.label ?? ""));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const target = e.target as HTMLElement;
    if (!target.hasAttribute("data-issue-focus")) return;
    const all = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-issue-focus]") ?? [])];
    const next = all[all.indexOf(target) + (e.key === "ArrowDown" ? 1 : -1)];
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  const statusOptions = statuses.map((s) => ({ value: s.id, label: s.label, icon: <StatusIcon kind={s.kind} color={s.color} /> }));
  const priorityOptions = PRIORITIES.map((p) => ({ value: p, label: labels.priorities[p], icon: <PriorityIcon priority={p} /> }));
  const personOptions = [{ value: UNASSIGNED, label: labels.unassigned, icon: <Icon.user className="size-3.5" /> }, ...people.map((p) => ({ value: p.id, label: p.name, icon: <Avatar name={p.name} src={p.avatar} size={16} /> }))];
  const shown = groups.filter((g) => g.items.length > 0 || (grouping === "status" && !q));

  return (
    <div className={cn("@container grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3", className)}>
      {toolbar && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 basis-48">
            <span className="sr-only">{labels.search}</span>
            <Icon.search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.search} className={cn(FIELD, "h-8 pl-8")} />
          </label>
          <Segmented
            label={labels.groupBy}
            value={grouping}
            onValueChange={setGrouping}
            options={(["status", "priority", "assignee"] as const).map((g) => ({ value: g, label: labels.groupings[g] }))}
          />
        </div>
      )}
      <div ref={listRef} onKeyDown={onKeyDown} aria-label={labels.list} role="region" className="grid grid-cols-[minmax(0,1fr)] gap-1 overflow-hidden rounded-xl bg-surface-1 py-1">
        {shown.length === 0 && <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">{labels.noMatch}</p>}
        {shown.map((g) => {
          const isFolded = folded.includes(g.id);
          const groupId = `issue-group-${g.id}`;
          return (
            <section key={g.id} aria-labelledby={groupId} className="grid grid-cols-[minmax(0,1fr)]">
              <div className="flex h-9 items-center gap-1 pr-1.5 pl-1.5">
                <h3 id={groupId} className="min-w-0">
                  <button
                    type="button"
                    aria-expanded={!isFolded}
                    onClick={() => setFolded((f) => (f.includes(g.id) ? f.filter((x) => x !== g.id) : [...f, g.id]))}
                    className={cn(FOCUS, "flex h-7 min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 text-[13px] font-semibold hover:bg-surface-2")}
                  >
                    <Icon.chevronRight className={cn("size-3.5 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none", !isFolded && "rotate-90")} />
                    {g.icon}
                    <span className="truncate">{g.label}</span>
                    <span className="font-mono text-[11px] font-normal text-muted-foreground">{g.items.length}</span>
                  </button>
                </h3>
                <span className="flex-1" />
                <button type="button" aria-label={labels.add(g.label)} onClick={() => setAdding(g.id)} className={cn(ICON_BUTTON, "size-7")}>
                  <Icon.plus className="size-3.5" />
                </button>
              </div>
              {!isFolded && (
                <ul className="grid grid-cols-[minmax(0,1fr)]">
                  {g.items.map((issue) => {
                    const status = statusOf(issue.status);
                    const person = personOf(issue.assignee);
                    const due = dueState(issue.due, today);
                    const closed = status?.kind === "done" || status?.kind === "cancelled";
                    return (
                      <li key={issue.id} className="group/row flex h-10 min-w-0 items-center gap-1 pr-2 pl-3 transition-colors duration-100 hover:bg-surface-2/60 motion-reduce:transition-none">
                        <PickMenu
                          value={issue.status}
                          options={statusOptions}
                          onValueChange={(v) => update(issue.id, { status: v }, labels.announce.status(issue.title, statusOf(v)?.label ?? v))}
                          label={labels.status(issue.title)}
                          triggerClassName="grid size-7 shrink-0 place-items-center rounded-md hover:bg-surface-3"
                        >
                          <StatusIcon kind={status?.kind ?? "todo"} color={status?.color} />
                        </PickMenu>
                        {issue.ref && <span className="hidden w-16 shrink-0 font-mono text-[11.5px] text-muted-foreground @md:block">{issue.ref}</span>}
                        {onOpen ? (
                          <button
                            type="button"
                            data-issue-focus=""
                            onClick={() => onOpen(issue)}
                            className={cn(FOCUS, "min-w-0 flex-1 cursor-pointer truncate rounded-[4px] px-1 text-left text-[13px] font-medium", closed ? "text-muted-foreground" : "text-foreground")}
                          >
                            {issue.title}
                          </button>
                        ) : (
                          <span data-issue-focus="" tabIndex={0} className={cn(FOCUS, "min-w-0 flex-1 truncate rounded-[4px] px-1 text-[13px] font-medium", closed ? "text-muted-foreground" : "text-foreground")}>
                            {issue.title}
                          </span>
                        )}
                        {issue.labels && issue.labels.length > 0 && (
                          <span className="hidden shrink-0 gap-1 @2xl:flex">
                            {issue.labels.map((l) => (
                              <span key={l.label} className="inline-flex h-5 items-center gap-1 rounded-full bg-surface-2 px-2 text-[11px] font-medium text-muted-foreground group-hover/row:bg-surface-3">
                                <span className="size-1.5 rounded-full" style={{ background: l.color ?? "var(--muted-foreground)" }} aria-hidden="true" />
                                {l.label}
                              </span>
                            ))}
                          </span>
                        )}
                        {issue.due && (
                          <span
                            className="hidden w-16 shrink-0 justify-end text-[12px] text-muted-foreground tabular-nums @lg:flex"
                            style={!closed && (due === "overdue" || due === "today") ? { color: ink(due === "overdue" ? "var(--destructive)" : "var(--primary)", 25) } : undefined}
                          >
                            {formatDay(issue.due, locale).replace(/\s?\d{4}$/, "")}
                            {!closed && due && labels.due[due] && <span className="sr-only">, {labels.due[due]}</span>}
                          </span>
                        )}
                        <PickMenu
                          value={issue.priority}
                          options={priorityOptions}
                          onValueChange={(v) => update(issue.id, { priority: v as IssuePriority }, labels.announce.priority(issue.title, labels.priorities[v as IssuePriority]))}
                          label={`${labels.priority(issue.title)} : ${labels.priorities[issue.priority]}`}
                          align="end"
                          triggerClassName="grid size-7 shrink-0 place-items-center rounded-md hover:bg-surface-3"
                        >
                          <PriorityIcon priority={issue.priority} />
                        </PickMenu>
                        <PickMenu
                          value={issue.assignee ?? UNASSIGNED}
                          options={personOptions}
                          onValueChange={(v) => update(issue.id, { assignee: v === UNASSIGNED ? null : v }, labels.announce.assignee(issue.title, personOf(v)?.name ?? labels.unassigned))}
                          label={`${labels.assignee(issue.title)} : ${person?.name ?? labels.unassigned}`}
                          align="end"
                          triggerClassName="grid size-7 shrink-0 place-items-center rounded-full hover:bg-surface-3"
                        >
                          {person ? <Avatar name={person.name} src={person.avatar} size={20} /> : <span className="grid size-5 place-items-center rounded-full shadow-[inset_0_0_0_1px_var(--border)] [border-style:dashed]"><Icon.user className="size-3 text-muted-foreground" /></span>}
                        </PickMenu>
                      </li>
                    );
                  })}
                  {g.items.length === 0 && adding !== g.id && <li className="flex h-9 items-center pl-11 text-[12.5px] text-muted-foreground">{labels.empty}</li>}
                  {adding === g.id && <QuickAddRow label={labels.add(g.label)} cancel={labels.cancel} placeholder={labels.addPlaceholder} onAdd={(t) => create(g.id, t)} onClose={() => setAdding(null)} icon={g.icon} />}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <LiveRegion message={message} />
    </div>
  );
}

function QuickAddRow({ label, cancel, placeholder, onAdd, onClose, icon }: { label: string; cancel: string; placeholder: string; onAdd: (title: string) => void; onClose: () => void; icon: React.ReactNode }) {
  const [title, setTitle] = React.useState("");
  return (
    <li className="flex h-10 items-center gap-2 pr-2 pl-4">
      <span className="grid size-5 place-items-center opacity-60">{icon}</span>
      <input
        autoFocus
        value={title}
        maxLength={240}
        aria-label={label}
        placeholder={placeholder}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={() => !title.trim() && onClose()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const t = title.trim();
            if (t) {
              onAdd(t);
              setTitle("");
            }
          } else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}
        className={cn(FIELD, "h-8 bg-surface-2")}
      />
      <button type="button" onClick={onClose} className={cn(GHOST, "h-8")}>
        <Icon.close className="size-3.5" />
        <span className="sr-only">{cancel}</span>
      </button>
    </li>
  );
}
