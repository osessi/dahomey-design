/**
 * Flow Gallery, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import { FlowGallery, FlowGalleryProps } from "../flow-gallery";

export default function FlowGalleryDemo(props: FlowGalleryProps) {
    return (
        <div className="w-full flex items-center justify-center p-0">
            <FlowGallery {...props} />
        </div>
    );
}
