"use client";

/**
 * Panel demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Page, Panel, PanelCaption, Place, Tier } from "@/registry/dahomey/mangacn/signature/panel"
import { Sfx } from "@/registry/dahomey/mangacn/signature/sfx"
import { SpeechBubble } from "@/registry/dahomey/mangacn/signature/speech-bubble"

function ByHand() {
  return (
    <div className="flex w-full justify-center">
      <div className="grid w-full max-w-xl gap-3">
        <Page format="square">
          <Tier height={1.2} slant={6}>
            <Panel width={1.6} slant={-5} bleed>
              <Place x="8%" y="12%" anchor="top-left">
                <PanelCaption position="free">The night before.</PanelCaption>
              </Place>
            </Panel>
            <Panel shape="jagged">
              <Place x="50%" y="50%">
                <Sfx size="md">DOOM</Sfx>
              </Place>
            </Panel>
          </Tier>
          <Tier>
            <Panel ink>
              <Place x="50%" y="40%" maxWidth="80%">
                <SpeechBubble variant="thought" pointAt={{ x: "50%", y: "95%" }}>
                  Who's there?
                </SpeechBubble>
              </Place>
            </Panel>
            <Panel width={1.3} shape="cloud" />
          </Tier>
        </Page>
      </div>
    </div>
  )
}


export default ByHand
