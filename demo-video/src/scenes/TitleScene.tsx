import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { colors, font } from "../tokens";
import { Glows, Logo } from "../ui";

export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoScale = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 100 },
  });
  const subOpacity = interpolate(frame, [15, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const subTranslate = interpolate(frame, [15, 40], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // gentle glow pulse
  const pulse = Math.sin(frame / 20) * 0.03;
  // fade out at the end
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{ background: colors.bg, color: colors.text, opacity: fadeOut }}
    >
      <Glows
        purpleOpacity={0.15 + pulse}
        blueOpacity={0.15 - pulse}
      />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            scale: String(0.9 + logoScale * 0.1),
            opacity: logoScale,
          }}
        >
          <Logo height={170} />
        </div>
        <div
          style={{
            fontFamily: font.family,
            fontSize: 40,
            fontWeight: 500,
            letterSpacing: 14,
            textTransform: "uppercase",
            color: colors.textDim,
            opacity: subOpacity,
            translate: `0px ${subTranslate}px`,
          }}
        >
          Employee Portal
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
