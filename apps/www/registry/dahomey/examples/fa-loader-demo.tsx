import { FaLoader } from "@/registry/dahomey/ui/fa-loader";

export default function FaLoaderDemo() {
  return (
    <div className="grid justify-items-center gap-8">
      <div className="flex items-end gap-10">
        <FaLoader size="sm" />
        <FaLoader size="md" />
        <FaLoader size="lg" />
      </div>
      <div className="flex items-center gap-3 rounded-lg bg-[var(--surface-1,var(--card))] px-4 py-3 text-sm text-muted-foreground">
        <FaLoader size="sm" color="var(--brand-2,var(--primary))" label="Synchronisation" />
        Synchronisation de tes fichiers
      </div>
    </div>
  );
}
