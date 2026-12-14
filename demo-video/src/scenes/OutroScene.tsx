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

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoEnter = spring({ frame, fps, config: { damping: 200 } });
  const taglineOpacity = interpolate(frame, [20, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const taglineY = interpolate(frame, [20, 45], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  // gradient underline draws left->right frames 40-70
  const underline = interpolate(frame, [40, 70], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const urlOpacity = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: colors.bg, color: colors.text }}>
      <Glows purpleOpacity={0.13} blueOpacity={0.13} />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <div style={{ opacity: logoEnter, scale: String(0.92 + logoEnter * 0.08) }}>
          <Logo height={140} />
        </div>
        <div
          style={{
            fontFamily: font.family,
            fontSize: 52,
            fontWeight: 600,
            marginTop: 36,
            opacity: taglineOpacity,
            translate: `0px ${taglineY}px`,
          }}
        >
          One portal. Every workflow.
        </div>
        <div
          style={{
            width: 320,
            height: 4,
            borderRadius: 2,
            marginTop: 24,
            background: colors.gradient,
            scale: `${underline}% 1`,
          }}
        />
        <div
          style={{
            fontFamily: font.family,
            fontSize: 24,
            color: colors.textFaint,
            marginTop: 40,
            opacity: urlOpacity,
          }}
        >
          gritsa.github.io
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
