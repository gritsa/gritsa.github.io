import React from "react";
import {
  AbsoluteFill,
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

const Badge: React.FC<{ status: "Pending" | "Approved" | "Rejected" }> = ({
  status,
}) => {
  const map = {
    Pending: [colors.yellowDim, colors.yellow],
    Approved: [colors.greenDim, colors.green],
    Rejected: [colors.redDim, colors.red],
  } as const;
  const [bg, fg] = map[status];
  return (
    <span
      style={{
        padding: "6px 16px",
        borderRadius: 999,
        background: bg,
        color: fg,
        fontSize: 16,
        fontWeight: 600,
        fontFamily: font.family,
      }}
    >
      {status === "Approved" ? "✓ " : ""}
      {status}
    </span>
  );
};

const ApplyModal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 20, fps, config: { damping: 200 } });
  const close = interpolate(frame, [128, 140], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame > 140) return null;
  const reason = "Family event".slice(
    0,
    Math.max(0, Math.floor((frame - 70) / 2)),
  );
  return (
    <AbsoluteFill
      style={{
        background: "rgba(0,0,0,0.6)",
        alignItems: "center",
        justifyContent: "center",
        opacity: close,
      }}
    >
      <div
        style={{
          scale: String(0.95 + enter * 0.05),
          opacity: enter,
        }}
      >
        <div
          style={{
            width: 560,
            padding: 36,
            background: "rgba(23,23,23,0.98)",
            border: `1px solid ${colors.border}`,
            borderRadius: radii.xxl,
            boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
            fontFamily: font.family,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>
            Apply Leave
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "14px 18px",
                background: colors.glassInput,
                border: `1px solid ${colors.border}`,
                borderRadius: radii.lg,
                fontSize: 20,
              }}
            >
              <span style={{ color: colors.textFaint }}>Leave Type</span>
              <span>Paid Leave ▾</span>
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              {["Nov 24, 2026", "Nov 25, 2026"].map((d) => (
                <div
                  key={d}
                  style={{
                    flex: 1,
                    padding: "14px 18px",
                    background: colors.glassInput,
                    border: `1px solid ${colors.border}`,
                    borderRadius: radii.lg,
                    fontSize: 20,
                  }}
                >
                  {d}
                </div>
              ))}
            </div>
            <div
              style={{
                padding: "14px 18px",
                background: colors.glassInput,
                border: `1px solid ${colors.border}`,
                borderRadius: radii.lg,
                fontSize: 20,
                minHeight: 56,
              }}
            >
              {reason || (
                <span style={{ color: colors.textFaint }}>Reason</span>
              )}
              {frame > 70 && frame < 90 ? (
                <span style={{ color: colors.purple }}>|</span>
              ) : null}
            </div>
            <div style={{ height: 6 }} />
            <GradientButton label="Submit Request (2 days)" fontSize={20} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const LeaveScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerEnter = spring({ frame, fps, config: { damping: 200 } });

  // balance ticks 14 -> 13 after modal submit (frame 140)
  const balance = Math.round(
    interpolate(frame, [140, 165], [14, 13], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  // new row appears at 150; badge morphs Pending -> Approved at 200
  const rowEnter = spring({ frame: frame - 150, fps, config: { damping: 200 } });
  const approved = frame >= 200;
  const checkPop = spring({ frame: frame - 200, fps, config: { damping: 12 } });

  return (
    <AppBg>
      <AppHeader
        active="Leaves"
        nav={NAV}
        user={USER}
        enterProgress={headerEnter}
      />
      <div style={{ position: "absolute", top: 120, left: 60, right: 60 }}>
        <div style={{ fontFamily: font.family, fontSize: 40, fontWeight: 700 }}>
          Leave Management
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 28 }}>
          <div
            style={{
              flex: 1,
              padding: 26,
              background: colors.glass,
              border: `1px solid ${colors.border}`,
              borderRadius: radii.xl,
              fontFamily: font.family,
            }}
          >
            <div style={{ fontSize: 17, color: "rgba(255,255,255,0.8)" }}>
              Paid Leave Balance
            </div>
            <div style={{ fontSize: 52, fontWeight: 700, marginTop: 8 }}>
              {balance}
              <span
                style={{
                  fontSize: 22,
                  color: colors.textFaint,
                  fontWeight: 400,
                }}
              >
                {" "}
                / 18
              </span>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              padding: 26,
              background: colors.glass,
              border: `1px solid ${colors.border}`,
              borderRadius: radii.xl,
              fontFamily: font.family,
            }}
          >
            <div style={{ fontSize: 17, color: "rgba(255,255,255,0.8)" }}>
              Sick Leave Balance
            </div>
            <div style={{ fontSize: 52, fontWeight: 700, marginTop: 8 }}>
              10
              <span
                style={{
                  fontSize: 22,
                  color: colors.textFaint,
                  fontWeight: 400,
                }}
              >
                {" "}
                / 18
              </span>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <div style={{ width: "100%" }}>
              <GradientButton label="+ Apply Leave" fontSize={20} />
            </div>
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
          {[
            ["Nov 10 – Nov 11", "Sick Leave", "Approved"],
            ["Oct 02", "National Holiday", "Approved"],
            ["Sep 15 – Sep 16", "Paid Leave", "Approved"],
          ].map(([dates, type, status]) => (
            <div
              key={dates}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 26px",
                borderBottom: `1px solid rgba(255,255,255,0.06)`,
                fontFamily: font.family,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 600, width: 260 }}>
                {dates}
              </div>
              <div style={{ fontSize: 19, color: colors.textDim, flex: 1 }}>
                {type}
              </div>
              <Badge status={status as "Approved"} />
            </div>
          ))}
          {frame >= 150 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 26px",
                background: approved
                  ? "rgba(72,187,120,0.06)"
                  : "rgba(236,201,75,0.05)",
                fontFamily: font.family,
                opacity: rowEnter,
                translate: `0px ${(1 - rowEnter) * 20}px`,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 600, width: 260 }}>
                Nov 24 – Nov 25
              </div>
              <div style={{ fontSize: 19, color: colors.textDim, flex: 1 }}>
                Paid Leave — Family event
              </div>
              <div style={{ scale: String(approved ? checkPop : 1) }}>
                <Badge status={approved ? "Approved" : "Pending"} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <ApplyModal />
    </AppBg>
  );
};
