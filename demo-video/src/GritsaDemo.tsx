import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { TitleScene } from "./scenes/TitleScene";
import { LoginScene } from "./scenes/LoginScene";
import { DashboardScene } from "./scenes/DashboardScene";
import { TimesheetScene } from "./scenes/TimesheetScene";
import { LeaveScene } from "./scenes/LeaveScene";
import { ManagerScene } from "./scenes/ManagerScene";
import { OutroScene } from "./scenes/OutroScene";

// Slide-in-from-right presentation for app-screen navigation feel
const SlideFromRightPresentation: React.FC<{
  children: React.ReactNode;
  presentationProgress: number;
  presentationDirection: "entering" | "exiting";
}> = ({ children, presentationProgress, presentationDirection }) => {
  if (presentationDirection === "exiting") {
    return <>{children}</>;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{ translate: `${(1 - presentationProgress) * 100}% 0` }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const slideFromRight = () => ({
  component: SlideFromRightPresentation,
  props: {},
});

// ---------------------------------------------------------------------------
// Scene durations are FIT TO THE VOICEOVER: each scene lasts exactly
// (voiceover clip duration + 0.6s tail). The VO clips are 44.1kHz PCM from
// heygen-voice-1-turbo (rate parsed from the Content-Type response header —
// hardcoding 24kHz previously caused 2x slow-motion playback).
//   01-title      5.16s -> 173 frames
//   02-login      7.80s -> 252 frames
//   03-dashboard  9.51s -> 304 frames
//   04-timesheet  7.89s -> 255 frames
//   05-leave      7.59s -> 246 frames
//   06-manager    8.05s -> 260 frames
//   07-outro      7.85s -> 254 frames
// 6 transitions x 15-frame overlap => 1654 frames (55.1s) total.
// ---------------------------------------------------------------------------
const SCENES: {
  name: string;
  durationInFrames: number;
  voiceover: string;
  component: React.FC;
  presentation: "fade" | "slide";
}[] = [
  { name: "1 · Title", durationInFrames: 173, voiceover: "01-title.wav", component: TitleScene, presentation: "fade" },
  { name: "2 · Login", durationInFrames: 252, voiceover: "02-login.wav", component: LoginScene, presentation: "fade" },
  { name: "3 · Dashboard", durationInFrames: 304, voiceover: "03-dashboard.wav", component: DashboardScene, presentation: "slide" },
  { name: "4 · Timesheet", durationInFrames: 255, voiceover: "04-timesheet.wav", component: TimesheetScene, presentation: "slide" },
  { name: "5 · Leave Request", durationInFrames: 246, voiceover: "05-leave.wav", component: LeaveScene, presentation: "slide" },
  { name: "6 · Manager Approval", durationInFrames: 260, voiceover: "06-manager.wav", component: ManagerScene, presentation: "slide" },
  { name: "7 · Outro", durationInFrames: 254, voiceover: "07-outro.wav", component: OutroScene, presentation: "fade" },
];

const TRANSITION_FRAMES = 15; // 0.5s

// Global-frame windows (start, end) during which voiceover is audible.
// Used to duck the background music. Derived from each clip's measured
// lead-in silence and speech-end (see scripts/measure_voiceover.py),
// offset by each scene's global start frame (cumulative durations minus
// 15-frame transition overlaps).
const DUCK_WINDOWS: [number, number][] = [
  [8, 151],    // title:    starts 0,    lead 0.28s, end 5.04s
  [166, 385],  // login:    starts 158,  lead 0.28s, end 7.58s
  [397, 672],  // dashboard:starts 395,  lead 0.08s, end 9.23s
  [691, 914],  // timesheet:starts 684,  lead 0.23s, end 7.66s
  [932, 1145], // leave:    starts 924,  lead 0.26s, end 7.35s
  [1164, 1389],// manager:  starts 1155, lead 0.30s, end 7.80s
  [1410, 1628],// outro:    starts 1400, lead 0.32s, end 7.61s
];

const MUSIC_BASE_VOLUME = 0.22;
const MUSIC_DUCKED_VOLUME = 0.07;
const DUCK_RAMP_FRAMES = 12;

// Background music volume: full level between narration, ducked while the
// voiceover plays, with short ramps to avoid audible steps.
const musicVolume = (frame: number): number => {
  for (const [start, end] of DUCK_WINDOWS) {
    if (frame >= start - DUCK_RAMP_FRAMES && frame <= end + DUCK_RAMP_FRAMES) {
      if (frame < start) {
        // ramping down into narration
        const t = (frame - (start - DUCK_RAMP_FRAMES)) / DUCK_RAMP_FRAMES;
        return MUSIC_BASE_VOLUME + (MUSIC_DUCKED_VOLUME - MUSIC_BASE_VOLUME) * t;
      }
      if (frame > end) {
        // ramping back up after narration
        const t = (frame - end) / DUCK_RAMP_FRAMES;
        return MUSIC_DUCKED_VOLUME + (MUSIC_BASE_VOLUME - MUSIC_DUCKED_VOLUME) * t;
      }
      return MUSIC_DUCKED_VOLUME;
    }
  }
  return MUSIC_BASE_VOLUME;
};

// Background music: starts after the title logo lands, fades out over the outro.
const MusicTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = Math.min(1, frame / 30);
  const fadeOutStart = 1654 - 90;
  const fadeOut =
    frame < fadeOutStart
      ? 1
      : Math.max(0, 1 - (frame - fadeOutStart) / 90);
  return (
    <Audio
      src={staticFile("music/cand3.mp3")}
      volume={(f) => musicVolume(f) * fadeIn * fadeOut}
    />
  );
};

export const GritsaDemo: React.FC = () => {
  return (
    <>
      <MusicTrack />
      <TransitionSeries>
        {SCENES.map((scene, i) => (
          <React.Fragment key={scene.name}>
            {i > 0 ? (
              <TransitionSeries.Transition
                presentation={
                  scene.presentation === "fade"
                    ? fade()
                    : slideFromRight()
                }
                timing={linearTiming({
                  durationInFrames: TRANSITION_FRAMES,
                })}
              />
            ) : null}
            <TransitionSeries.Sequence
              name={scene.name}
              durationInFrames={scene.durationInFrames}
            >
              <scene.component />
              <Audio
                src={staticFile(`voiceover/${scene.voiceover}`)}
                volume={0.95}
              />
            </TransitionSeries.Sequence>
          </React.Fragment>
        ))}
      </TransitionSeries>
    </>
  );
};
