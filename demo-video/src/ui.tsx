import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { colors, font, radii } from "./tokens";
import { inter } from "./fonts";

// Two huge blurred radial glows — the signature Login/Title background
export const Glows: React.FC<{
  purpleOpacity?: number;
  blueOpacity?: number;
}> = ({ purpleOpacity = 0.15, blueOpacity = 0.15 }) => (
  <>
    <div
      style={{
        position: "absolute",
        top: -200,
        right: -150,
        width: 800,
        height: 800,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${colors.purple} 0%, transparent 70%)`,
        opacity: purpleOpacity,
        filter: "blur(120px)",
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: -150,
        left: -100,
        width: 600,
        height: 600,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${colors.blue} 0%, transparent 70%)`,
        opacity: blueOpacity,
        filter: "blur(120px)",
      }}
    />
  </>
);

// Glass card primitive
export const GlassCard: React.FC<{
  width?: number | string;
  padding?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ width, padding = 40, style, children }) => (
  <div
    style={{
      width,
      padding,
      background: colors.glass,
      border: `1px solid ${colors.border}`,
      borderRadius: radii.xxl,
      backdropFilter: "blur(20px)",
      boxShadow: "0 25px 70px rgba(0,0,0,0.5)",
      ...style,
    }}
  >
    {children}
  </div>
);

// Filled input matching Chakra dark filled variant
export const Input: React.FC<{
  placeholder: string;
  value: string;
  caret?: boolean;
  icon?: React.ReactNode;
}> = ({ placeholder, value, caret, icon }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: colors.glassInput,
      border: `1px solid ${colors.border}`,
      borderRadius: radii.lg,
      padding: "16px 18px",
      fontSize: 22,
      color: colors.text,
      fontFamily: font.family,
    }}
  >
    {icon}
    {value ? (
      <span style={{ color: colors.text }}>
        {value}
        {caret ? <Caret /> : null}
      </span>
    ) : (
      <span style={{ color: colors.textFaint }}>{placeholder}</span>
    )}
  </div>
);

export const Caret: React.FC = () => (
  <span
    style={{
      display: "inline-block",
      width: 2,
      height: 24,
      marginLeft: 2,
      background: colors.purple,
      verticalAlign: "middle",
    }}
  />
);

// Gradient button
export const GradientButton: React.FC<{
  label: string;
  width?: number | string;
  shimmer?: number; // 0..1 sweep progress
  fontSize?: number;
}> = ({ label, width = "100%", shimmer, fontSize = 22 }) => (
  <div
    style={{
      width,
      padding: "16px 0",
      textAlign: "center",
      borderRadius: radii.lg,
      background: colors.gradient,
      color: "#fff",
      fontWeight: 600,
      fontSize,
      fontFamily: font.family,
      position: "relative",
      overflow: "hidden",
      boxShadow: "0 10px 30px rgba(102,126,234,0.35)",
    }}
  >
    {label}
    {shimmer !== undefined && shimmer > 0 && shimmer < 1 ? (
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${shimmer * 140 - 20}%`,
          width: "20%",
          background:
            "linear-gradient(105deg, transparent, rgba(255,255,255,0.35), transparent)",
        }}
      />
    ) : null}
  </div>
);

// Gritsa logo (light variant for dark bg)
export const Logo: React.FC<{ height?: number }> = ({ height = 85 }) => (
  <Img
    src={staticFile("gritsa-logo-light.svg")}
    style={{ height, width: height * 2 }}
  />
);

// App header chrome (sticky top bar with nav + user chip)
export const AppHeader: React.FC<{
  active: string;
  nav: string[];
  user?: { name: string; role: string };
  enterProgress?: number; // 0..1 header slide-down
}> = ({ active, nav, user, enterProgress = 1 }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 80,
      display: "flex",
      alignItems: "center",
      padding: "0 40px",
      gap: 28,
      background: "rgba(10,10,10,0.8)",
      backdropFilter: "blur(10px)",
      borderBottom: `1px solid ${colors.border}`,
      color: colors.text, // ensure all header text inherits light color
      translate: `0px ${(1 - enterProgress) * -100}%`,
      opacity: enterProgress,
    }}
  >
    <Logo height={44} />
    <div style={{ display: "flex", gap: 6, marginLeft: 12 }}>
      {nav.map((item) => (
        <div
          key={item}
          style={{
            padding: "10px 16px",
            borderRadius: radii.md,
            fontSize: 19,
            fontFamily: font.family,
            fontWeight: 500,
            color: item === active ? colors.text : colors.textDim,
            background:
              item === active ? colors.glassStrong : "transparent",
          }}
        >
          {item}
        </div>
      ))}
    </div>
    {user ? (
      <div
        style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 14px",
          borderRadius: radii.xl,
          background: colors.glass,
          border: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            background: colors.gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 17,
            color: "#fff",
          }}
        >
          {user.name[0]}
        </div>
        <div style={{ fontFamily: font.family }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>{user.name}</div>
          <div style={{ fontSize: 13, color: colors.textFaint }}>
            {user.role}
          </div>
        </div>
      </div>
    ) : null}
  </div>
);

// Full-screen app background
export const AppBg: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <AbsoluteFill
    style={{ background: colors.bg, fontFamily: inter, color: colors.text }}
  >
    <Glows purpleOpacity={0.08} blueOpacity={0.08} />
    {children}
  </AbsoluteFill>
);
