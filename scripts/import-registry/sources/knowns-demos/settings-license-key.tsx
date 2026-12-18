"use client";

import { LicenseKeySettings } from "@/components/ui/knowns/blocks/settings/settings-license-key";

export default function Demo() {
  return (
    <div className="w-[760px]">
      <LicenseKeySettings
        title="Clés de licence"
        description="Une clé par projet. Gardez-les hors de votre dépôt."
        locale="fr-FR"
        keys={[
          { id: "l1", display: "DHMY-••••-••••-7Q2X", status: "active", createdAt: "2026-09-12", label: "Site principal" },
          { id: "l2", display: "DHMY-••••-••••-K81P", status: "revoked", createdAt: "2026-03-02", label: "Ancien prototype" },
        ]}
        usage={{ label: "Activations", used: 3, limit: 5 }}
        onReveal={async () => ({ ok: true, key: "DHMY-4F2A-9C7E-7Q2X" })}
        onRegenerate={async () => ({ ok: true, key: "DHMY-1B3D-5E7F-9A0C" })}
      />
    </div>
  );
}
