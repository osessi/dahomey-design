"use client";

/**
 * Server panel, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  McpServerPanel,
  type McpServer,
} from "../elements/mcp-server-panel";

const SERVERS: readonly McpServer[] = [
  {
    id: "github",
    name: "depot-mcp",
    transport: "streamable-http",
    status: "connected",
    tools: ["lister_tickets", "ouvrir_fusion", "lire_diff"],
  },
  {
    id: "linear",
    name: "tickets",
    transport: "sse",
    status: "needs-auth",
    tools: [],
  },
  {
    id: "fs",
    name: "fichiers",
    transport: "stdio",
    status: "connected",
    tools: ["lire_fichier", "ecrire_fichier"],
  },
];

export function McpServerPanelDemo() {
  const [expandedId, setExpandedId] = useState("github");
  const [authorized, setAuthorized] = useState(false);

  return (
    <McpServerPanel
      servers={SERVERS.map((server) =>
        authorized && server.id === "linear"
          ? {
              ...server,
              status: "connected" as const,
              tools: ["lister_tickets", "creer_ticket"],
            }
          : server,
      )}
      expandedId={expandedId}
      onToggle={(id) => setExpandedId((current) => (current === id ? "" : id))}
      onAuthorize={() => setAuthorized(true)}
    />
  );
}
