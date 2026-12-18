"use client";

/**
 * Switch Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {SwitchDisclosure} from "@/registry/dahomey/watermelon/switch-disclosure";

const SwitchDisclosureDemo = () => {
    return (
        <div className="flex items-center justify-center">
            <SwitchDisclosure
                title="Predictive Completion"
                subOptionLabel="Inline Completion"
                onToggleChange={(enabled) => {
                    console.log("Main toggle:", enabled);
                }}
                onSubOptionChange={(checked) => {
                    console.log("Sub option:", checked);
                }}
            />
        </div>
    );
};

export default SwitchDisclosureDemo;