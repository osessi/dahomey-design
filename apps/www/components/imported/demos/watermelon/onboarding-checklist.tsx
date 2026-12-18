"use client";

/**
 * Onboarding Checklist (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OnboardingChecklist } from "@/registry/dahomey/watermelon/onboarding-checklist";

const DEMO_STEPS = [
    { id: 1, title: "Create your profile", isCompleted: true },
    { id: 2, title: "Add your first campaign", isCompleted: true },
    { id: 3, title: "Set budget & rules", isCompleted: false },
    { id: 4, title: "Invite creators", isCompleted: false },
    { id: 5, title: "Review submissions & approve", isCompleted: false },
];

export default function OnboardingChecklistDemo() {
    return (
            <OnboardingChecklist steps={DEMO_STEPS} />
    );
}