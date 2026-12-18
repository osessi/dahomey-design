export default function SilverDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <div className="dahomey-silver grid w-56 gap-1 rounded-xl bg-[var(--surface-1,var(--card))] p-5">
        <span className="text-sm font-semibold">Dahomey Pro</span>
        <span className="text-xs text-muted-foreground">Un liseré d’argent dont le reflet tourne.</span>
      </div>
      <span className="dahomey-silver rounded-sm bg-[var(--surface-2,var(--muted))] px-2 py-1 text-[11px] font-semibold">Pro</span>
      <button type="button" className="dahomey-silver h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">
        Passer à Pro
      </button>
    </div>
  );
}
