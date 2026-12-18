"use client";

import * as React from "react";
import { ControlList } from "@/registry/dahomey/ui/compliance/control-list";
import { SoaTable } from "@/registry/dahomey/ui/compliance/soa-table";
import { TrustCenter } from "@/registry/dahomey/ui/compliance/trust-center";
import { LessonPlayer, type Course } from "@/registry/dahomey/ui/lms/lesson-player";
import type { ScormData } from "@/registry/dahomey/ui/lms/lms-core";
import { Quiz } from "@/registry/dahomey/ui/lms/quiz";
import { ScormPlayer } from "@/registry/dahomey/ui/lms/scorm-player";
import { FRAMEWORK, QUIZ_KEY, QUIZ_QUESTIONS, SCORM_SCOS, SOA, TRUST } from "./sample";

export type DemoSize = "full" | "card";

const noop = () => () => {};
/** False on the server and during hydration: the demos keep state and read the browser. */
const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/** Room the demo takes while it waits for the browser, so the page does not jump. */
const HEIGHT: Record<string, number> = { "control-list": 720, "soa-table": 760, "trust-center": 820, "scorm-player": 620, "lesson-player": 640, quiz: 460 };

/** A live demo of one compliance or learning item. */
export function ComplianceLmsDemo({ slug }: { slug: string; size?: DemoSize }) {
  const mounted = useMounted();
  if (!mounted) return <div aria-hidden="true" className="rounded-xl bg-surface-1" style={{ height: HEIGHT[slug] ?? 400 }} />;
  switch (slug) {
    case "control-list":
      return <ControlList defaultFramework={FRAMEWORK} defaultOpen={["c-5-1"]} />;
    case "soa-table":
      return <SoaTable defaultEntries={SOA} />;
    case "trust-center":
      return <TrustCenter {...TRUST} onRequestAccess={() => wait(600)} onSubscribe={() => wait(400)} />;
    case "scorm-player":
      return <ScormDemo />;
    case "lesson-player":
      return <LessonPlayer course={COURSE} />;
    case "quiz":
      return <Quiz title="Ganvié, la cité lacustre" questions={QUIZ_QUESTIONS} answerKey={QUIZ_KEY} passMark={75} attempts={3} />;
    default:
      return null;
  }
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const LEARNER = { id: "demo", name: "Awa" };

/** The demo keeps the learner's data in memory only: reopening a chapter resumes it, a reload starts over. */
function ScormDemo() {
  const [data, setData] = React.useState<Record<string, ScormData>>({});
  return (
    <ScormPlayer
      title="Hameçonnage : les bons réflexes"
      version="2004"
      scos={SCORM_SCOS}
      learner={LEARNER}
      data={data}
      onCommit={(sco, d) => setData((all) => ({ ...all, [sco]: d }))}
      showLog
      height={540}
    />
  );
}

const COURSE: Course = {
  title: "Découvrir Ganvié",
  modules: [
    {
      id: "m1",
      title: "La cité lacustre",
      lessons: [
        {
          id: "l1",
          kind: "video",
          title: "Une ville sur l'eau",
          src: "/demo-media/video/ganvie.mp4",
          poster: "/demo-media/video/ganvie-poster.webp",
          captions: { src: "/demo-media/video/ganvie.vtt", label: "Français", lang: "fr" },
          duration: 13,
        },
        {
          id: "l2",
          kind: "text",
          title: "Vivre au rythme du lac",
          minTime: 20,
          duration: 120,
          body: (
            <>
              <p>
                Ganvié se trouve au Bénin, sur le lac Nokoué, au nord de Cotonou. On la surnomme souvent la « Venise de l&apos;Afrique » : ses maisons sont posées sur des pilotis
                de bois, au-dessus de l&apos;eau.
              </p>
              <h4>Une ville refuge</h4>
              <p>
                Le village a été fondé par les Tofinu, qui ont trouvé sur le lac un refuge que les guerriers venus de la terre ferme ne pouvaient atteindre. La vie s&apos;y est
                organisée autour de l&apos;eau, et elle l&apos;est encore.
              </p>
              <h4>Ce que la vidéo montre</h4>
              <ul>
                <li>les déplacements en pirogue, d&apos;une maison à l&apos;autre ;</li>
                <li>les maisons sur pilotis ;</li>
                <li>le marché flottant, qui ouvre tôt le matin.</li>
              </ul>
            </>
          ),
        },
      ],
    },
    {
      id: "m2",
      title: "Vérifier ses acquis",
      lessons: [{ id: "l3", kind: "quiz", title: "Quiz : Ganvié", quiz: { questions: QUIZ_QUESTIONS, answerKey: QUIZ_KEY, passMark: 75 } }],
    },
  ],
};
