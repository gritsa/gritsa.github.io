import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, font, radii } from "../tokens";
import { AppHeader, AppBg } from "../ui";

const NAV = ["Dashboard", "My Space", "Timesheet", "Expenses", "Leaves", "Manager"];
const USER = { name: "Priya Patel", role: "Manager" };

export const ManagerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerEnter = spring({ frame, fps, config: { damping: 200 } });

  // approve click at frame 150 (mid-narration, "one click to approve");
  // row flashes green 150-165
  const flash = interpolate(frame, [150, 158, 170], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const approved = frame >= 152;
  const checkPop = spring({ frame: frame - 152, fps, config: { damping: 12 } });
  const btnPress = interpolate(frame, [148, 152, 156], [1, 0.94, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AppBg>
      <AppHeader
        active="Manager"
        nav={NAV}
        user={USER}
        enterProgress={headerEnter}
      />
      <div style={{ position: "absolute", top: 120, left: 60, right: 60 }}>
        <div style={{ fontFamily: font.family, fontSize: 40, fontWeight: 700 }}>
          Team Leave Requests
        </div>
        <div
          style={{
            fontFamily: font.family,
            fontSize: 20,
            color: colors.textDim,
            marginTop: 8,
          }}
        >
          2 requests awaiting your review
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
            { name: "Rohan Mehta", dates: "Dec 01 – Dec 02", type: "Paid Leave", pending: true },
            { name: "Sara Khan", dates: "Nov 27", type: "Sick Leave", pending: true },
            { name: "Dev Nair", dates: "Nov 12", type: "Paid Leave", pending: false },
          ].map((req, i) => {
            const enter = spring({
              frame: frame - 15 - i * 6,
              fps,
              config: { damping: 200, stiffness: 120 },
            });
            const isTarget = i === 0;
            const rowApproved = isTarget && approved;
            return (
              <div
                key={req.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "22px 26px",
                  borderBottom: `1px solid rgba(255,255,255,0.06)`,
                  fontFamily: font.family,
                  opacity: enter,
                  translate: `0px ${(1 - enter) * 20}px`,
                  background: isTarget
                    ? `rgba(72,187,120,${flash * 0.18})`
                    : "transparent",
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: "50%",
                    background: colors.gradient,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 19,
                  }}
                >
                  {req.name[0]}
                </div>
                <div style={{ width: 240 }}>
                  <div style={{ fontSize: 20, fontWeight: 600 }}>
                    {req.name}
                  </div>
                  <div style={{ fontSize: 15, color: colors.textFaint }}>
                    {req.dates} · {req.type}
                  </div>
                </div>
                <div style={{ flex: 1 }} />
                {req.pending && !rowApproved ? (
                  <div style={{ display: "flex", gap: 12 }}>
                    <div
                      style={{
                        padding: "10px 24px",
                        borderRadius: radii.md,
                        background: colors.greenDim,
                        color: colors.green,
                        fontSize: 18,
                        fontWeight: 600,
                        scale: String(isTarget ? btnPress : 1),
                      }}
                    >
                      Approve
                    </div>
                    <div
                      style={{
                        padding: "10px 24px",
                        borderRadius: radii.md,
                        background: colors.redDim,
                        color: colors.red,
                        fontSize: 18,
                        fontWeight: 600,
                      }}
                    >
                      Reject
                    </div>
                  </div>
                ) : (
                  <div style={{ scale: String(rowApproved ? checkPop : 1) }}>
                    <span
                      style={{
                        padding: "8px 18px",
                        borderRadius: 999,
                        background: colors.greenDim,
                        color: colors.green,
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                    >
                      ✓ Approved
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* team avatar cluster */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginTop: 32,
            fontFamily: font.family,
            fontSize: 18,
            color: colors.textDim,
          }}
        >
          <div style={{ display: "flex" }}>
            {["RM", "SK", "DN", "AK", "JT"].map((ini, i) => (
              <div
                key={ini}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: colors.glassStrong,
                  border: `2px solid ${colors.bg}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 15,
                  fontWeight: 600,
                  marginLeft: i === 0 ? 0 : -12,
                }}
              >
                {ini}
              </div>
            ))}
          </div>
          +8 team members
        </div>
      </div>
    </AppBg>
  );
};
