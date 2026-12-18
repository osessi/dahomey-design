"use client";

/**
 * Split Actions (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SplitActions from "@/registry/dahomey/watermelon/split-actions"
import {  PenTool, Share2 } from "lucide-react"

export default function DemoBase() {
    const actions = [
        { icon: PenTool, label: "Edit" },
        { icon: Share2, label: "Share" },
    ]
    return (
        <SplitActions actions={actions} />
    )
}