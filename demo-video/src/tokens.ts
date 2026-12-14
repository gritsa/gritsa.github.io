// Design tokens mirrored from portal-app/src/theme.ts (Chakra UI dark theme)
export const colors = {
  bg: "#0a0a0a",
  glass: "rgba(255,255,255,0.05)",
  glassStrong: "rgba(255,255,255,0.08)",
  glassInput: "rgba(255,255,255,0.06)",
  border: "rgba(255,255,255,0.1)",
  borderStrong: "rgba(255,255,255,0.2)",
  text: "#ffffff",
  textDim: "rgba(255,255,255,0.7)",
  textFaint: "rgba(255,255,255,0.45)",
  purple: "#8b5cf6",
  blue: "#3b82f6",
  green: "#48bb78",
  greenDim: "rgba(72,187,120,0.15)",
  yellow: "#ecc94b",
  yellowDim: "rgba(236,201,75,0.15)",
  red: "#fc8181",
  redDim: "rgba(252,129,129,0.15)",
  gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
} as const;

export const font = {
  family:
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
} as const;

export const radii = {
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
} as const;

// Shared scene timing (frames @ 30fps)
export const FPS = 30;
