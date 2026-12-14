import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, font, radii } from "../tokens";
import { AppHeader, AppBg } from "../ui";

const NAV = ["Dashboard", "My Space", "Timesheet", "Expenses", "Leaves"];
const USER = { name: "Aarav Sharma", role: "Employee" };

const DAYS = [
  { day: "Mon 02", type: "Full Day", desc: "Sprint work — portal revamp" },
  { day: "Tue 03", type: "Full Day", desc: "API integration & testing" },
  { day: "Wed 04", type: "Full Day", desc: "Design review with team" },
  { day: "Thu 05", type: "Half Day", desc: "Client walkthrough" },
  { day: "Fri 06", type: "Leave", desc: "Approved leave (auto-filled)" },
  { day: "Sat 07", type: "Weekend", desc: "" },
];

const TypePill: React.FC<{ type: string }> = ({ type }) => {
  const map: Record<string, [string, string]> = {
    "Full Day": [colors.greenDim, colors.green],
    "Half Day": [colors.yellowDim, colors.yellow],
    Leave: [colors.purple + "26", colors.purple],
    Holiday: [colors.blue + "26", colors.blue],
    Weekend: ["rgba(255,255,255,0.06)", colors.textFaint],
  };
  const [bg, fg] = map[type] ?? ["rgba(255,255,255,0.06)", colors.textFaint];
  return (
    <span
      style={{
        padding: "6px 14px",
        borderRadius: 999,
        background: bg,
        color: fg,
        fontSize: 16,
        fontWeight: 500,
        fontFamily: font.family,
      }}
    >
      {type}
    </span>
  );
};

const Toast: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 150, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [215, 230], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < 150) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 60,
        bottom: 50,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "18px 26px",
        background: "rgba(30,30,30,0.95)",
        border: `1px solid ${colors.border}`,
        borderLeft: `4px solid ${colors.green}`,
        borderRadius: radii.lg,
        boxShadow: "0 15px 40px rgba(0,0,0,0.5)",
        opacity: Math.min(enter, exit),
        translate: `0px ${(1 - enter) * 20}px`,
        fontFamily: font.family,
        fontSize: 21,
      }}
    >
      <span style={{ color: colors.green, fontSize: 24 }}>✓</span>
      Timesheet submitted
    </div>
  );
};

export const TimesheetScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerEnter = spring({ frame, fps, config: { damping: 200 } });

  // typing into Wed 04 row description, frames 90-130
  const typed = "Design review with team".slice(
    0,
    Math.max(0, Math.floor((frame - 90) / 1.8)),
  );

  const submitPulse = interpolate(frame, [140, 155, 170], [1, 1.05, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AppBg>
      <AppHeader
        active="Timesheet"
        nav={NAV}
        user={USER}
        enterProgress={headerEnter}
      />
      <div style={{ position: "absolute", top: 120, left: 60, right: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ fontFamily: font.family, fontSize: 40, fontWeight: 700 }}>
            Timesheet
          </div>
          <div
            style={{
              display: "flex",
              gap: 12,
              fontFamily: font.family,
              fontSize: 19,
              color: colors.textDim,
            }}
          >
            <span
              style={{
                padding: "8px 18px",
                background: colors.glass,
                border: `1px solid ${colors.border}`,
                borderRadius: radii.md,
              }}
            >
              November 2026 ▾
            </span>
            <span
              style={{
                padding: "8px 18px",
                background: colors.yellowDim,
                color: colors.yellow,
                borderRadius: 999,
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              Draft
            </span>
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            background: colors.glass,
            border: `1px solid ${colors.border}`,
            borderRadius: radii.xl,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "16px 24px",
              borderBottom: `1px solid ${colors.border}`,
              fontFamily: font.family,
              fontSize: 16,
              fontWeight: 600,
              color: colors.textFaint,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            <div style={{ width: 180 }}>Day</div>
            <div style={{ width: 220 }}>Type</div>
            <div>Description</div>
          </div>
          {DAYS.map((row, i) => {
            const enter = spring({
              frame: frame - 25 - i * 5,
              fps,
              config: { damping: 200, stiffness: 120 },
            });
            const isTypingRow = i === 2;
            const desc = isTypingRow
              ? typed
              : row.desc;
            return (
              <div
                key={row.day}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "18px 24px",
                  borderBottom:
                    i < DAYS.length - 1
                      ? `1px solid rgba(255,255,255,0.06)`
                      : "none",
                  fontFamily: font.family,
                  opacity: enter,
                  translate: `0px ${(1 - enter) * 20}px`,
                }}
              >
                <div style={{ width: 180, fontSize: 20, fontWeight: 600 }}>
                  {row.day}
                </div>
                <div style={{ width: 220 }}>
                  <TypePill type={row.type} />
                </div>
                <div style={{ fontSize: 19, color: colors.textDim }}>
                  {desc}
                  {isTypingRow && frame > 90 && frame < 135 ? (
                    <span style={{ color: colors.purple }}>|</span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 16,
            marginTop: 28,
          }}
        >
          <div
            style={{
              padding: "15px 32px",
              borderRadius: radii.lg,
              border: `1px solid ${colors.borderStrong}`,
              fontFamily: font.family,
              fontSize: 20,
              fontWeight: 500,
            }}
          >
            Save as Draft
          </div>
          <div style={{ scale: String(submitPulse) }}>
            <div
              style={{
                padding: "15px 32px",
                borderRadius: radii.lg,
                background: colors.gradient,
                fontFamily: font.family,
                fontSize: 20,
                fontWeight: 600,
                boxShadow: "0 10px 30px rgba(102,126,234,0.35)",
              }}
            >
              Submit Timesheet
            </div>
          </div>
        </div>
      </div>
      <Toast />
    </AppBg>
  );
};
