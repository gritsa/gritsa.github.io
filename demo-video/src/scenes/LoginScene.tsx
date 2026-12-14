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
import { Glows, GlassCard, Input, GradientButton, Logo } from "../ui";

const EMAIL = "aarav@gritsa.com";
const PASSWORD = "••••••••••";

export const LoginScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 200, stiffness: 100 } });
  const cardY = interpolate(enter, [0, 1], [40, 0]);

  // typewriter: email types frames 30-70, password 80-115
  const email = EMAIL.slice(0, Math.max(0, Math.floor((frame - 30) / 2.2)));
  const password =
    frame > 80 ? PASSWORD.slice(0, Math.floor((frame - 80) / 2)) : "";

  // shimmer sweep on button frames 120-140
  const shimmer = interpolate(frame, [120, 140], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // button press: scale down frames 145-155
  const press = interpolate(frame, [145, 152, 160], [1, 0.96, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  // whole card fades/scales out at end
  const exit = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ background: colors.bg, color: colors.text }}>
      <Glows />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity: exit,
          scale: String(0.97 + 0.03 * exit),
        }}
      >
        <div
          style={{
            scale: String(press),
            translate: `0px ${cardY}px`,
            opacity: enter,
          }}
        >
          <GlassCard width={440} padding={44}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                marginBottom: 28,
              }}
            >
              <Logo height={72} />
              <div
                style={{
                  fontFamily: font.family,
                  fontSize: 30,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                Welcome Back
              </div>
              <div
                style={{
                  fontFamily: font.family,
                  fontSize: 18,
                  color: colors.textDim,
                }}
              >
                Sign in to your Gritsa account
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input
                placeholder="you@gritsa.com"
                value={email}
                caret={frame > 30 && frame < 72}
              />
              <Input
                placeholder="Enter your password"
                value={password}
                caret={frame >= 80 && frame < 118}
              />
              <div style={{ height: 8 }} />
              <GradientButton label="Sign In" shimmer={shimmer} />
              <div
                style={{
                  textAlign: "center",
                  fontFamily: font.family,
                  fontSize: 17,
                  color: colors.purple,
                  marginTop: 4,
                }}
              >
                Forgot password?
              </div>
            </div>
            <div
              style={{
                textAlign: "center",
                fontFamily: font.family,
                fontSize: 16,
                color: colors.textFaint,
                marginTop: 26,
              }}
            >
              Don't have an account?{" "}
              <span style={{ color: colors.purple }}>Sign up</span>
            </div>
          </GlassCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
