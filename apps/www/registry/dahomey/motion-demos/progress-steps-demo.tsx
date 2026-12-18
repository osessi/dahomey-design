"use client";

import * as React from "react";
import { ProgressSteps } from "@/components/dahomey/motion/progress-steps";

const STEPS = ["Lecture de components.json", "Téléchargement de l'élément", "Installation de motion", "Écriture des fichiers"];

export default function ProgressStepsDemo() {
  const [done, setDone] = React.useState(false);
  // Stands in for the real work: it ends after five seconds.
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), 5200);
    return () => window.clearTimeout(timer);
  }, []);
  return <ProgressSteps steps={STEPS} done={done} doneLabel="Prêt à l'emploi" className="w-full max-w-[320px]" />;
}
