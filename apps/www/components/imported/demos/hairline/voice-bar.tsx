"use client";

/**
 * Voice bar demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a typed question gets a spoken answer, a French voice clip from
// public/demo-media/voice (see THIRD_PARTY.md), and the wave follows the real audio.
import { useEffect, useState } from "react";
import { useVoiceAudio, VoiceBar, type VoiceBarState } from "@/registry/dahomey/hairline/voice-bar";
import "./_sounds";

export default function Demo() {
  const [state, setState] = useState<VoiceBarState>("idle");
  const [voice, setVoice] = useState<HTMLAudioElement | null>(null);
  useEffect(() => {
    const audio = new Audio("/demo-media/voice/fr-femme-reponse.mp3");
    audio.preload = "auto";
    audio.onended = () => setState("idle");
    setVoice(audio);
    return () => audio.pause();
  }, []);
  const meter = useVoiceAudio(voice);

  return (
    <div className="w-[520px] max-w-full">
      <VoiceBar
        placeholder="Posez une question…"
        state={state}
        onStateChange={setState}
        getLevel={meter.getLevel}
        getSpectrum={meter.getSpectrum}
        onSubmit={() =>
          new Promise<void>((resolve) => setTimeout(resolve, 900)).then(() => {
            if (!voice) return setState("idle");
            voice.currentTime = 0;
            setState("speaking");
            voice.play().catch(() => setState("idle"));
          })
        }
        onCancel={() => {
          voice?.pause();
          setState("idle");
        }}
      />
    </div>
  );
}
