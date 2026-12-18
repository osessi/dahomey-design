"use client";

/**
 * Task Widget Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TaskWidget, type TaskData } from "@/registry/dahomey/watermelon/task-widget-disclosure";

const MOCK_DATA: TaskData = {
    title: "Design System",
    progress: 75,
    completedCount: 3,
    totalCount: 4,
    priority: "Urgent",
    status: "In Progress",
    subtasks: [
        { id: '1', title: "Design Tokens", completed: true },
        { id: '2', title: "Color System", completed: true },
        { id: '3', title: "Type System", completed: true },
        { id: '4', title: "Documentation", completed: false },
    ],
    assignees: [
        { name: "Chloe", avatar: "/demo-media/render-cowrie.webp", color: "bg-surface-1" },
        { name: "Anna", avatar: "/demo-media/render-magnifier.webp", color: "bg-surface-1" },
        { name: "Ramesh", avatar: "/demo-media/render-calabash.webp", color: "bg-surface-1" },
    ]
};

function TaskWidgetDemo() {
    return (
        <div className="flex justify-center items-center">
            <TaskWidget data={MOCK_DATA} />
        </div>
    );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="task-widget-disclosure">
      <TaskWidgetDemo />
    </ScopedLayoutGroup>
  );
}
