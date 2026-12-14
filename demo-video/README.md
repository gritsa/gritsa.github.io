# Gritsa Employee Portal — Demo Video (Remotion)

Programmatically-drawn demo video of the portal UI (no screen recording), built
from the storyboard in `../docs/demo-video-storyboard.md`.

## Output

- **`out/gritsa-demo.mp4`** — 1920×1080, 30fps, 46.5s (1395 frames), ~1.6 MB
- `out/verify-*.png` — single-frame checkpoints for each scene

## Scenes (TransitionSeries, 30fps)

| # | Scene | Duration | Transition in |
|---|-------|----------|---------------|
| 1 | Title sting (logo + "Employee Portal") | 4s | — |
| 2 | Login (glass card, typewriter inputs, shimmer, press) | 6s | fade |
| 3 | Dashboard (header slide-down, stat cards count up, projects, quick actions) | 10s | fade |
| 4 | Timesheet (row cascade, typing, submit pulse, success toast) | 10s | slide from right |
| 5 | Leave request (apply modal, Pending → Approved badge morph, balance tick) | 8s | slide from right |
| 6 | Manager approval (approve click, green flash, avatar cluster) | 6s | slide from right |
| 7 | Outro (logo, tagline, gradient underline, gritsa.github.io) | 6s | fade |

Total = 50s of scenes − 3.5s of transition overlaps = **46.5s**.

## Structure

- `src/tokens.ts` — design tokens mirrored from `portal-app/src/theme.ts`
  (colors `#0a0a0a` bg, `#8b5cf6`→`#3b82f6` brand, `135deg #667eea→#764ba2`
  button gradient, glass surfaces, radii)
- `src/fonts.ts` — Inter via `@remotion/google-fonts` (400/500/600/700)
- `src/ui.tsx` — shared primitives: `Glows`, `GlassCard`, `Input`,
  `GradientButton`, `Logo`, `AppHeader`, `AppBg`
- `src/scenes/*.tsx` — one component per scene
- `src/GritsaDemo.tsx` — TransitionSeries timeline
- `src/Root.tsx` — `<Composition id="GritsaDemo">` registration
- `public/gritsa-logo-light.svg` — logo with dark-text stops replaced with
  white (derived from `portal-app/src/assets/Gritsa-Logo-V2-Subtle.svg`)

## Commands

```bash
npm run dev                      # Remotion Studio preview
npx remotion render GritsaDemo out/gritsa-demo.mp4
npm run lint                     # eslint + tsc
```
