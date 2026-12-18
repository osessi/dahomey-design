import { Database, FileText, Mail, MessageSquare } from "lucide-react";
import { HeadingMarkGroup } from "@/components/ui/knowns/heading-mark";

export default function Demo() {
  return (
    <h2 className="w-[640px] text-center text-[40px] leading-tight font-semibold tracking-[-0.03em]">
      Branché sur{" "}
      <HeadingMarkGroup
        marks={[
          { icon: <Mail />, label: "Messagerie" },
          { icon: <MessageSquare />, label: "Discussion" },
          { icon: <FileText />, label: "Documents" },
          { icon: <Database />, label: "Base de données" },
        ]}
      />{" "}
      et le reste de vos outils.
    </h2>
  );
}
