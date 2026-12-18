"use client";

/**
 * Liste de projets, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Archive as ArchiveIcon, Copy as CopyIcon, Ellipsis as DotsThreeIcon, FolderOpen as FolderOpenIcon, List as ListBulletsIcon, Pencil as PencilSimpleIcon, Plus as PlusIcon, LayoutGrid as SquaresFourIcon, Star as StarIcon } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarGroup } from "../../ui/avatar";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateIcon,
  EmptyStateTitle,
} from "../../ui/empty-state";
import {
  MenuContent,
  MenuItem,
  MenuPopover,
  MenuSeparator,
  MenuTrigger,
} from "../../ui/menu";
import { ProgressBar } from "../../ui/progress-bar";
import { SearchField } from "../../ui/search-field";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "../../ui/segmented-control";
import { Select } from "../../ui/select";
import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableHeader,
} from "../../ui/table";
import { showToast } from "../../ui/toast";
import { ToggleButton } from "../../ui/toggle-button";
import { cn } from "../../ui/utils";
import {
  formatDay,
  initialProjects,
  type Project,
  type ProjectStatus,
  statuses,
  today,
} from "./data";
import {
  CreateProjectDialog,
  type NewProject,
  RenameProjectDialog,
} from "./project-dialog";

type View = "grid" | "list";
type Sort = "updated" | "due" | "name";

const statusBadge = {
  "on-track": "success",
  "at-risk": "warning",
  "off-track": "error",
  completed: "neutral",
} as const satisfies Record<ProjectStatus, string>;

const tileColor = {
  1: "bg-(--chart-1)",
  2: "bg-(--chart-2)",
  3: "bg-(--chart-3)",
  4: "bg-(--chart-4)",
  5: "bg-(--chart-5)",
} satisfies Record<Project["color"], string>;

const sortOptions = [
  { id: "updated", name: "Last updated" },
  { id: "due", name: "Due date" },
  { id: "name", name: "Name" },
];

function statusName(status: ProjectStatus) {
  return statuses.find((item) => item.id === status)?.name ?? "";
}

function ProjectTile({ project }: { project: Project }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg text-sm font-semibold text-background",
        tileColor[project.color],
      )}
    >
      {project.name[0]}
    </span>
  );
}

function DueDate({
  project,
  bare = false,
}: {
  project: Project;
  bare?: boolean;
}) {
  const late = project.status !== "completed" && project.due < today;
  const dueToday = project.status !== "completed" && project.due === today;
  return (
    <span
      className={cn(
        "tabular-nums text-muted-foreground",
        late && "font-medium text-destructive",
      )}
    >
      {!bare && (project.status === "completed" ? "Closed " : "Due ")}
      {dueToday ? (bare ? "Today" : "today") : formatDay(project.due)}
    </span>
  );
}

export function ProjectsPage() {
  const [projects, setProjects] = useState(initialProjects);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");
  const [starredOnly, setStarredOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("updated");
  const [view, setView] = useState<View>("grid");
  const [createOpen, setCreateOpen] = useState(false);
  const [createKey, setCreateKey] = useState(0);
  const [renaming, setRenaming] = useState<{
    key: number;
    project: Project;
  } | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);

  const terms = query.trim().toLowerCase();
  const visible = projects
    .filter((project) => {
      if (status !== "all" && project.status !== status) return false;
      if (starredOnly && !project.starred) return false;
      return `${project.name} ${project.client}`.toLowerCase().includes(terms);
    })
    .sort((a, b) => {
      if (a.starred !== b.starred) return a.starred ? -1 : 1;
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "due") return a.due.localeCompare(b.due);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  const active = projects.filter((project) => project.status !== "completed");
  const atRisk = projects.filter(
    (project) => project.status === "at-risk" || project.status === "off-track",
  );
  const filtered = terms !== "" || status !== "all" || starredOnly;
  const names = projects.map((project) => project.name);
  const clients = [...new Set(projects.map((project) => project.client))].sort(
    (a, b) => a.localeCompare(b),
  );

  function openCreate() {
    setCreateKey((key) => key + 1);
    setCreateOpen(true);
  }

  function update(id: string, patch: Partial<Project>) {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, ...patch } : project,
      ),
    );
  }

  function create(input: NewProject) {
    const project: Project = {
      id: crypto.randomUUID(),
      name: input.name,
      client: input.client,
      status: "on-track",
      done: 0,
      total: input.tasks,
      due: input.due,
      updatedAt: new Date().toISOString(),
      members: ["Elena Ruiz"],
      starred: false,
      color: ((projects.length % 5) + 1) as Project["color"],
    };
    setProjects((current) => [project, ...current]);
    setCreateOpen(false);
    setQuery("");
    setStatus("all");
    setStarredOnly(false);
    setSort("updated");
    showToast({
      title: `${project.name} created`,
      description:
        input.tasks > 0
          ? `The template added ${input.tasks} tasks.`
          : "Add the first task from the project board.",
      variant: "success",
    });
  }

  function duplicate(project: Project) {
    let name = `${project.name} copy`;
    let index = 2;
    while (names.includes(name)) {
      name = `${project.name} copy ${index}`;
      index += 1;
    }
    const copy: Project = {
      ...project,
      id: crypto.randomUUID(),
      name,
      status: "on-track",
      done: 0,
      starred: false,
      updatedAt: new Date().toISOString(),
    };
    setProjects((current) => [copy, ...current]);
    showToast({ title: `${name} created` });
  }

  function archive(project: Project) {
    const snapshot = projects;
    setProjects((current) => current.filter((item) => item.id !== project.id));
    showToast({
      title: `${project.name} archived`,
      action: { label: "Undo", onAction: () => setProjects(snapshot) },
    });
  }

  function actions(project: Project) {
    return (
      <MenuTrigger>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={`Actions for ${project.name}`}
        >
          <DotsThreeIcon size={20} strokeWidth={2.5} aria-hidden="true" />
        </Button>
        <MenuPopover placement="bottom end">
          <MenuContent aria-label={`Actions for ${project.name}`}>
            <MenuItem
              onAction={() => {
                setRenaming((current) => ({
                  key: (current?.key ?? 0) + 1,
                  project,
                }));
                setRenameOpen(true);
              }}
            >
              <PencilSimpleIcon size={16} aria-hidden="true" />
              Rename
            </MenuItem>
            <MenuItem onAction={() => duplicate(project)}>
              <CopyIcon size={16} aria-hidden="true" />
              Duplicate
            </MenuItem>
            <MenuSeparator />
            <MenuItem variant="destructive" onAction={() => archive(project)}>
              <ArchiveIcon size={16} aria-hidden="true" />
              Archive
            </MenuItem>
          </MenuContent>
        </MenuPopover>
      </MenuTrigger>
    );
  }

  function star(project: Project) {
    return (
      <ToggleButton
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={`Star ${project.name}`}
        isSelected={project.starred}
        onChange={(starred) => update(project.id, { starred })}
        className="selected:bg-transparent selected:hover:bg-muted"
      >
        <StarIcon size="1em"
          fill={project.starred ? "currentColor" : "none"}
          aria-hidden="true"
          className={cn(project.starred && "text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))]")}
        />
      </ToggleButton>
    );
  }

  return (
    <div className="min-h-svh bg-background px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid w-full max-w-6xl gap-4">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="grid gap-1">
            <h1 className="text-2xl leading-tight font-semibold tracking-tight">
              Projects
            </h1>
            <p className="text-sm text-muted-foreground">
              {active.length} active · {atRisk.length} need attention
            </p>
          </div>
          <Button onPress={openCreate}>
            <PlusIcon data-icon="inline-start" size={16} aria-hidden="true" />
            New project
          </Button>
        </header>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-2">
          <SearchField
            aria-label="Search projects"
            placeholder="Project or client"
            size="sm"
            value={query}
            onChange={setQuery}
            className="w-full sm:w-64"
          />
          <Select
            aria-label="Status"
            size="sm"
            options={[{ id: "all", name: "All statuses" }, ...statuses]}
            value={status}
            onChange={(key) => setStatus(key as "all" | ProjectStatus)}
            className="w-[calc(50%-0.25rem)] sm:w-40"
          />
          <Select
            aria-label="Sort by"
            size="sm"
            options={sortOptions}
            value={sort}
            onChange={(key) => setSort(key as Sort)}
            className="w-[calc(50%-0.25rem)] sm:w-40"
          />
          <ToggleButton
            size="sm"
            isSelected={starredOnly}
            onChange={setStarredOnly}
          >
            <StarIcon size="1em"
              data-icon="inline-start"
              fill={starredOnly ? "currentColor" : "none"}
              aria-hidden="true"
            />
            Starred
          </ToggleButton>
          <SegmentedControl
            aria-label="Layout"
            size="sm"
            value={view}
            onValueChange={(details) => {
              if (details.value === "grid" || details.value === "list") {
                setView(details.value);
              }
            }}
            className="ms-auto"
          >
            <SegmentedControlItem value="grid">
              <SquaresFourIcon size="1em"
                fill={view === "grid" ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="sr-only">Grid</span>
            </SegmentedControlItem>
            <SegmentedControlItem value="list">
              <ListBulletsIcon size="1em"
                strokeWidth={view === "list" ? 2.5 : 2}
                aria-hidden="true"
              />
              <span className="sr-only">List</span>
            </SegmentedControlItem>
          </SegmentedControl>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
            <EmptyState className="border-0">
              <EmptyStateIcon>
                <FolderOpenIcon size="1em" />
              </EmptyStateIcon>
              <EmptyStateTitle>
                {starredOnly && !terms && status === "all"
                  ? "No starred projects"
                  : filtered
                    ? "No projects match"
                    : "No projects yet"}
              </EmptyStateTitle>
              <EmptyStateDescription>
                {starredOnly && !terms && status === "all"
                  ? "Star a project to keep it at the top of the list."
                  : filtered
                    ? "Change the search or clear the filters."
                    : "Create a project to plan work with your team."}
              </EmptyStateDescription>
              <EmptyStateActions>
                {filtered ? (
                  <Button
                    variant="outline"
                    onPress={() => {
                      setQuery("");
                      setStatus("all");
                      setStarredOnly(false);
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button onPress={openCreate}>New project</Button>
                )}
              </EmptyStateActions>
            </EmptyState>
          </div>
        ) : view === "grid" ? (
          <ul
            aria-label="Projects"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((project) => (
              <li
                key={project.id}
                className="grid min-w-0 gap-4 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-start gap-3">
                  <ProjectTile project={project} />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold">
                      {project.name}
                    </h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {project.client}
                    </p>
                  </div>
                  <div className="-me-1.5 -mt-1 flex items-center">
                    {star(project)}
                    {actions(project)}
                  </div>
                </div>
                <ProgressBar
                  label={
                    project.total === 0
                      ? "No tasks"
                      : `${project.done} of ${project.total} tasks`
                  }
                  value={project.done}
                  maxValue={Math.max(project.total, 1)}
                  className="[--primary:var(--muted-foreground)] **:data-[slot=progress-bar-label]:font-normal **:data-[slot=progress-bar-label]:text-muted-foreground"
                />
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant={statusBadge[project.status]} dot>
                    {statusName(project.status)}
                  </Badge>
                  <DueDate project={project} />
                  <AvatarGroup className="ms-auto">
                    {project.members.slice(0, 3).map((name) => (
                      <Avatar key={name} name={name} size="xs" />
                    ))}
                  </AvatarGroup>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table aria-label="Projects" className="min-w-[46rem]">
              <TableHeader>
                <Column isRowHeader>Project</Column>
                <Column>Status</Column>
                <Column>Progress</Column>
                <Column>Due</Column>
                <Column>Team</Column>
                <Column>
                  <span className="sr-only">Actions</span>
                </Column>
              </TableHeader>
              <TableBody items={visible}>
                {(project) => (
                  <Row id={project.id}>
                    <Cell>
                      <div className="flex items-center gap-3">
                        <ProjectTile project={project} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{project.name}</p>
                          <p className="truncate text-muted-foreground">
                            {project.client}
                          </p>
                        </div>
                      </div>
                    </Cell>
                    <Cell>
                      <Badge variant={statusBadge[project.status]} dot>
                        {statusName(project.status)}
                      </Badge>
                    </Cell>
                    <Cell>
                      <ProgressBar
                        aria-label={`${project.name} progress`}
                        value={project.done}
                        maxValue={Math.max(project.total, 1)}
                        className="w-36 [--primary:var(--muted-foreground)]"
                      />
                    </Cell>
                    <Cell>
                      <DueDate project={project} bare />
                    </Cell>
                    <Cell>
                      <AvatarGroup>
                        {project.members.slice(0, 3).map((name) => (
                          <Avatar key={name} name={name} size="xs" />
                        ))}
                      </AvatarGroup>
                    </Cell>
                    <Cell>
                      <div className="flex items-center justify-end">
                        {star(project)}
                        {actions(project)}
                      </div>
                    </Cell>
                  </Row>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <CreateProjectDialog
        key={`create-${createKey}`}
        isOpen={createOpen}
        onOpenChange={setCreateOpen}
        clients={clients}
        names={names}
        onCreate={create}
      />
      {renaming && (
        <RenameProjectDialog
          key={`rename-${renaming.key}`}
          isOpen={renameOpen}
          onOpenChange={setRenameOpen}
          initialName={renaming.project.name}
          names={names}
          onRename={(name) => {
            update(renaming.project.id, { name });
            setRenameOpen(false);
            showToast({ title: "Project renamed" });
          }}
        />
      )}
    </div>
  );
}
