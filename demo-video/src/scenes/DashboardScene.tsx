import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { colors, font, radii } from "../tokens";
import { AppHeader, AppBg, GradientButton } from "../ui";

const NAV = ["Dashboard", "My Space", "Timesheet", "Expenses", "Leaves"];
const USER = { name: "Aarav Sharma", role: "Employee" };

const StatCard: React.FC<{
  label: string;
  value: string;
  help: string;
  index: number;
  countTo?: number;
}> = ({ label, value, help, index, countTo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - 30 - index * 3,
    fps,
    config: { damping: 200, stiffness: 120 },
  });
  const count =
    countTo !== undefined
      ? Math.round(
          interpolate(frame, [40 + index * 3, 75 + index * 3], [0, countTo], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          }),
        )
      : null;

  return (
    <div
      style={{
        flex: 1,
        padding: 28,
        background: colors.glass,
        border: `1px solid ${colors.border}`,
        borderRadius: radii.xl,
        backdropFilter: "blur(10px)",
        opacity: enter,
        scale: String(0.9 + enter * 0.1),
      }}
    >
      <div
        style={{
          fontFamily: font.family,
          fontSize: 17,
          color: "rgba(255,255,255,0.8)",
          marginBottom: 10,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: font.family,
          fontSize: 52,
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {count !== null ? count : value}
      </div>
      <div
        style={{
          fontFamily: font.family,
          fontSize: 15,
          color: colors.textFaint,
          marginTop: 8,
        }}
      >
        {help}
      </div>
    </div>
  );
};

const Welcome: React.FC = () => {
  const frame = useCurrentFrame();
  const text = "Welcome back, Aarav!";
  const typed = text.slice(0, Math.floor(frame / 1.6));
  return (
    <div style={{ fontFamily: font.family }}>
      <div style={{ fontSize: 44, fontWeight: 700 }}>
        {typed}
        {frame < text.length * 1.6 + 8 ? (
          <span style={{ color: colors.purple }}>|</span>
        ) : null}
      </div>
      <div
        style={{
          fontSize: 21,
          color: "rgba(255,255,255,0.7)",
          marginTop: 8,
          opacity: interpolate(frame, [40, 55], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Here's your overview
      </div>
    </div>
  );
};

export const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerEnter = spring({ frame, fps, config: { damping: 200 } });
  const projectsEnter = spring({
    frame: frame - 60,
    fps,
    config: { damping: 200, stiffness: 100 },
  });
  const actionsEnter = spring({
    frame: frame - 72,
    fps,
    config: { damping: 200, stiffness: 100 },
  });

  return (
    <AppBg>
      <AppHeader
        active="Dashboard"
        nav={NAV}
        user={USER}
        enterProgress={headerEnter}
      />
      <div
        style={{
          position: "absolute",
          top: 120,
          left: 60,
          right: 60,
        }}
      >
        <Welcome />
        <div style={{ display: "flex", gap: 24, marginTop: 36 }}>
          <StatCard
            index={0}
            label="Paid & Sick Leaves"
            countTo={14}
            value=""
            help="days remaining this year"
          />
          <StatCard
            index={1}
            label="National Holidays"
            countTo={8}
            value=""
            help="observed per year"
          />
          <StatCard
            index={2}
            label="Active Projects"
            countTo={3}
            value=""
            help="you're assigned to"
          />
          <StatCard index={3} label="Role" value="Employee" help="Gritsa team" />
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
          <div
            style={{
              flex: 1.4,
              padding: 28,
              background: colors.glass,
              border: `1px solid ${colors.border}`,
              borderRadius: radii.xl,
              opacity: projectsEnter,
              translate: `0px ${(1 - projectsEnter) * 30}px`,
            }}
          >
            <div
              style={{
                fontFamily: font.family,
                fontSize: 24,
                fontWeight: 600,
                marginBottom: 18,
              }}
            >
              Your Projects
            </div>
            {[
              ["Portal Revamp", "Employee portal redesign & rollout"],
              ["Mobile App v2", "Cross-platform employee app"],
              ["HR Analytics", "Workforce insights dashboard"],
            ].map(([name, desc]) => (
              <div
                key={name}
                style={{
                  padding: "16px 18px",
                  marginBottom: 12,
                  background: colors.glassStrong,
                  borderRadius: radii.lg,
                  fontFamily: font.family,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 600 }}>{name}</div>
                <div style={{ fontSize: 16, color: colors.textDim, marginTop: 4 }}>
                  {desc}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              flex: 1,
              padding: 28,
              background: colors.glass,
              border: `1px solid ${colors.border}`,
              borderRadius: radii.xl,
              opacity: actionsEnter,
              translate: `0px ${(1 - actionsEnter) * 30}px`,
            }}
          >
            <div
              style={{
                fontFamily: font.family,
                fontSize: 24,
                fontWeight: 600,
                marginBottom: 18,
              }}
            >
              Quick Actions
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <GradientButton label="Fill Timesheet" fontSize={20} />
              <GradientButton label="Apply for Leave" fontSize={20} />
              <div
                style={{
                  padding: "15px 0",
                  textAlign: "center",
                  borderRadius: radii.lg,
                  border: `1px solid ${colors.borderStrong}`,
                  fontFamily: font.family,
                  fontSize: 20,
                  fontWeight: 500,
                  color: colors.text,
                }}
              >
                View Profile
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppBg>
  );
};
