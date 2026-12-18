"use client";

import { useState } from "react";
import { CallOverlay, RecordingOverlay, useCallTimer } from "@/components/ui/knowns/call-overlay/call-overlay";

export default function Demo() {
  const [startedAt] = useState(() => new Date(Date.now() - 83_000));
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [recording, setRecording] = useState(true);
  const elapsed = useCallTimer(startedAt, true);
  return (
    <div className="grid w-[420px] gap-4">
      <CallOverlay name="Awa, assistante vocale" status="live" muted={muted} onMutedChange={setMuted} recording={recording} onRecordingChange={setRecording} speaker="agent" elapsedMs={elapsed} defaultExpanded onEnd={() => {}} />
      <RecordingOverlay title="Note vocale" paused={paused} onPausedChange={setPaused} elapsedMs={elapsed - 60_000} onStop={() => {}} onDiscard={() => {}}>
        Enregistrée dans votre bibliothèque à l'arrêt.
      </RecordingOverlay>
    </div>
  );
}
