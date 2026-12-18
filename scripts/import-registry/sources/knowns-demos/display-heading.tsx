import { Button } from "@/components/ui/knowns/button";
import { DisplayIntro } from "@/components/ui/knowns/blocks/marketing/display-heading";

export default function Demo() {
  return (
    <div className="w-[1100px] py-10">
      <DisplayIntro highlight="le groupe de discussion" lead="Échanges, trous et heures, au même endroit." actions={<Button size="lg">Planifier une semaine</Button>}>
        Des plannings sans le groupe de discussion.
      </DisplayIntro>
    </div>
  );
}
