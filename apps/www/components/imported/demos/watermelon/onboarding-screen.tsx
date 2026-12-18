"use client";

/**
 * Onboarding Screen (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OnboardingScreen } from "@/registry/dahomey/watermelon/onboarding-screen";

export default function OnboardingDemo() {
    const handleOnboardingComplete = (data: any) => {
        console.log("Onboarding Data Captured:", data);
    };

    return (
        <div className="w-full">
            <OnboardingScreen 
                title="Create Workspace"
                subtitle="Setting up your private workspace for collaboration."
                businessNameLabel="Workspace Name"
                businessNamePlaceholder="e.g. Design Team"
                legalNameLabel="Company Entity"
                legalNamePlaceholder="e.g. Design Lab LLC"
                nextButtonText="Continue Setup"
                finishButtonText="Launch App"
                tooltipMainText="Upload workspace logo"
                rightSectionDescription="This information will be used to customize your dashboard experience and team collaboration settings."
                onComplete={handleOnboardingComplete} 
            />
        </div>
    );
}