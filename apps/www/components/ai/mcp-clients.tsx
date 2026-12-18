"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";
import { AiLogo, type BrandId } from "./ai-logos";

/** The MCP clients the guide covers, in tab order. */
export const MCP_CLIENTS = [
  { id: "claude-code", name: "Claude Code", logo: "claude-code" },
  { id: "cursor", name: "Cursor", logo: "cursor" },
  { id: "vscode", name: "VS Code", logo: "vscode" },
  { id: "windsurf", name: "Windsurf", logo: "windsurf" },
  { id: "codex", name: "Codex", logo: "codex" },
] as const satisfies readonly { id: string; name: string; logo: BrandId }[];

export type McpClientId = (typeof MCP_CLIENTS)[number]["id"];

/** One tab per MCP client, each with its logo; the panels are the <McpClient> children. */
export function McpClients({ children }: { children: ReactNode }) {
  return (
    <Tabs defaultValue="claude-code" className="dh-mcp not-prose gap-0 overflow-hidden rounded-[14px] bg-surface-1">
      <div className="overflow-x-auto p-2 [scrollbar-width:none]">
        <TabsList className="dh-seg-tabs dh-card-tabs" aria-label="Client MCP">
          {MCP_CLIENTS.map((client) => (
            <TabsTrigger key={client.id} value={client.id} data-client={client.id} className="gap-1.5">
              <AiLogo tool={client.logo} className="size-4 shrink-0 object-contain" />
              {client.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {children}
    </Tabs>
  );
}

/** The setup of one client, under its own title. */
export function McpClient({ id, title, children }: { id: McpClientId; title: string; children: ReactNode }) {
  const client = MCP_CLIENTS.find((c) => c.id === id)!;
  return (
    <TabsContent value={id} keepMounted className="dh-mcp-panel px-4 pt-2 pb-4" data-testid={`mcp-${id}`}>
      <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
        <AiLogo tool={client.logo} className="size-5 shrink-0 object-contain" />
        {title}
      </h3>
      <div className="dh-prose mt-3">{children}</div>
    </TabsContent>
  );
}
