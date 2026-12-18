"use client";

/**
 * Integration card, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usePreviewMode } from "../../use-preview-mode";
import { SimpleComponentDemoPage } from "../demo-shell";
import { INTEGRATION_SAMPLE, IntegrationCard } from "../../cards/integration-card";
import { getGalleryItem } from "../demo-shell";

const item = getGalleryItem("integration-card");

export default function Page() {
  const isPreview = usePreviewMode();
  return (
    <SimpleComponentDemoPage
      item={item}
      description="Connect a third-party app. Lists the permissions it asks for, walks through the OAuth hand-off with a live handshake, then shows the account, sync state and a guarded disconnect."
      dependencies={["motion/react", "lucide-react", "@/components/bjork-ui/_core/dahomey-theme"]}
      interactionRows={[
        { label: "States", value: "Not connected, connecting, connected, failed, needs attention" },
        { label: "Permissions", value: "Disclosure; required scopes locked, optional ones toggle before connecting" },
        { label: "Announcements", value: "Every state change is read by a polite live region" },
      ]}
      usageCode={`import { IntegrationCard } from "../../cards/integration-card";

<IntegrationCard
  app={{ name: "Ledgerline", publisher: "Ledgerline Labs", description: "Sync invoices into your books.", color: "var(--brand-3)" }}
  host={{ name: "Fieldwork", color: "var(--primary)" }}
  scopes={[
    { id: "invoices.read", label: "Read invoices", required: true },
    { id: "invoices.write", label: "Mark invoices paid" },
  ]}
  onConnect={async (scopes) => {
    const account = await startOAuth("ledgerline", scopes); // reject to show the error state
    return { name: account.email, connectedAt: Date.now(), lastSyncedAt: Date.now() };
  }}
  onDisconnect={() => api.revoke("ledgerline")}
  onSync={async () => (await api.sync("ledgerline")).finishedAt}
/>`}
      previewScaleClassName="w-[440px] scale-[0.86]"
    >
      <IntegrationCard
        key={isPreview ? "preview" : "live"}
        defaultStatus={isPreview ? "connected" : "disconnected"}
        defaultAccount={isPreview ? INTEGRATION_SAMPLE.account : undefined}
        now={isPreview ? INTEGRATION_SAMPLE.now : undefined}
      />
    </SimpleComponentDemoPage>
  );
}
