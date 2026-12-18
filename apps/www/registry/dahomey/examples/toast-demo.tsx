"use client";

import { Button } from "@/registry/dahomey/ui/button";
import { Toaster, toast } from "@/registry/dahomey/ui/toast";

function upload() {
  return new Promise<{ name: string }>((resolve) => setTimeout(() => resolve({ name: "rapport.pdf" }), 2200));
}

export default function ToastDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="primary"
        onClick={() =>
          toast.success("Modifications enregistrées", {
            description: "À l'instant",
            action: { label: "Annuler", onClick: () => toast("Modifications annulées") },
          })
        }
      >
        Enregistrer
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(upload(), {
            loading: "Envoi de rapport.pdf",
            success: (file) => `${file.name} envoyé`,
            error: "Échec de l'envoi",
          })
        }
      >
        Envoyer
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.error("Paiement refusé", { description: "Ta carte n'a pas été débitée." })}
      >
        Échec
      </Button>
      <Toaster />
    </div>
  );
}
