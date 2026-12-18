import { ArrowRight, CircleArrowUp, GitBranch } from "lucide-react";
import { ConsequenceButton } from "@/registry/dahomey/uibrik/consequence-button/consequence-button";

// The page's usage example, with the detail its controls set (branch and target).
export default function Preview() {
  return (
    <ConsequenceButton
      variant="primary"
      duration={0.35}
      delay={90}
      launch
      radius={12}
      icon={<CircleArrowUp />}
      detail={
        <>
          <GitBranch size={16} /> main <ArrowRight size={16} /> production
        </>
      }
    >
      Deploy
    </ConsequenceButton>
  );
}
