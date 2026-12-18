/**
 * Draggable Card List (Motion), from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import DraggableCardList, { DraggableCardListProps } from "../motion/draggable-card-list";

export default function DraggableCardListMotionDemo(props: DraggableCardListProps) {
    return (
        <div className="w-full">
            <div className="mx-auto w-full max-w-4xl p-4 sm:p-6 md:p-8">
                <DraggableCardList {...props} />
            </div>
        </div>
    );
}
