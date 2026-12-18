"use client";

/**
 * Agent Avatar demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import AgentAvatar from "@/registry/dahomey/smoothui/agent-avatar";

const AgentAvatarDemo = () => (
  <div className="flex flex-wrap items-center justify-center gap-6 p-8">
    <div className="text-center">
      <AgentAvatar seed="Harper" size={80} />
      <p className="mt-2 text-muted-foreground text-sm">
        Harper
      </p>
    </div>
    <div className="text-center">
      <AgentAvatar seed="Lucas" size={80} />
      <p className="mt-2 text-muted-foreground text-sm">
        Lucas
      </p>
    </div>
    <div className="text-center">
      <AgentAvatar seed="Olivia" size={80} />
      <p className="mt-2 text-muted-foreground text-sm">
        Olivia
      </p>
    </div>
    <div className="text-center">
      <AgentAvatar seed="Benjamin" size={80} />
      <p className="mt-2 text-muted-foreground text-sm">
        Benjamin
      </p>
    </div>
    <div className="text-center">
      <AgentAvatar seed="Charlotte" size={80} />
      <p className="mt-2 text-muted-foreground text-sm">
        Charlotte
      </p>
    </div>
  </div>
);

export default AgentAvatarDemo;
