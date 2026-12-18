/**
 * Infrastructure Topology, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import InfrastructureTopology, { InfrastructureTopologyProps } from "../infrastructure-topology";

export default function InfrastructureTopologyDemo(props: InfrastructureTopologyProps) {
    return (
        <div className="w-full py-[10px] flex items-center justify-center">
            <InfrastructureTopology {...props} />
        </div>
    );
}
