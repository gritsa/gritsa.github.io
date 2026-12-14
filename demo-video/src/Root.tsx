import React from "react";
import { Composition } from "remotion";
import { GritsaDemo } from "./GritsaDemo";

// Scene durations (frames): 173 + 252 + 304 + 255 + 246 + 260 + 254 = 1744
// minus transition overlaps (6 x 15 frames = 90)
// = 1654 frames (55.1s) total.
// Each scene duration = voiceover clip length + 0.6s tail (see GritsaDemo.tsx).
// VO clips are 44.1kHz (rate parsed from the TTS response header).
export const TOTAL_DURATION = 1654;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GritsaDemo"
        component={GritsaDemo}
        durationInFrames={TOTAL_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
