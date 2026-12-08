# Gritsa Employee Portal

An internal employee-management platform for Gritsa, built as a React + Supabase PWA and
deployed to GitHub Pages at **[portal.gritsa.com](https://portal.gritsa.com)**. The repo also
contains a fully programmatic Remotion demo video that recreates the portal's UI — no screen
recording — complete with AI-generated voiceover and background music.

---

## Overview

The repo has two main parts:

### 1. The Portal App (`portal-app/`)

A dark-themed, glassmorphism-styled employee portal serving three role-gated audiences:

| Role | Capabilities |
|---|---|
| **Employee** | Dashboard, profile & document uploads, monthly timesheets, leave applications, expenses, policies |
| **Manager** | Leave & expense approvals, team oversight, team timesheets |
| **HR-Finance / Admin** | User & role management, projects, org chart, holiday config, payroll, offboarding, policy authoring |

The frontend is a React 19 + Chakra UI single-page app backed entirely by a Supabase project
(Postgres + Auth + Storage + Edge Functions) — there is no separate backend service. The
database's Row Level Security policies are the real authorization boundary.

### 2. The Demo Video (`demo-video/`)

A ~55-second product demo built with [Remotion](https://remotion.dev): every frame of the
portal UI is drawn programmatically in React, styled to match the app's design system
(dark `#0a0a0a` background, Inter font, purple→blue gradients, glass cards). Narration is
generated via OpenRouter TTS, and a background music track ducks automatically under the voice.

**Rendered output:** `demo-video/out/gritsa-demo.mp4` (1920×1080, 30fps).

---

## Repo Structure

```
gritsa.github.io/
├── index.html, assets/     # BUILD OUTPUT for GitHub Pages — never hand-edit
├── 404.html, CNAME,        # GitHub Pages routing / custom domain (load-bearing)
│   .nojekyll, sw.js
├── build-and-deploy.sh     # Local build helper (cleans stale artifacts, then builds)
├── docs/                   # Engineering docs — the source of truth for how things work
│   ├── architecture.md
│   ├── auth-and-roles.md
│   ├── data-model.md
│   ├── deployment.md
│   ├── edge-functions.md
│   ├── known-issues.md
│   └── demo-video-storyboard.md
├── portal-app/             # ALL portal source lives here
│   ├── src/
│   │   ├── pages/          # Screens by role: Dashboard, Timesheet, LeaveManagement,
│   │   │                   #   admin/, manager/, hr-finance/ ...
│   │   ├── components/     # Shared UI (Layout, ProtectedRoute, ...)
│   │   ├── contexts/       # AuthContext
│   │   ├── config/         # Supabase client
│   │   ├── theme.ts        # Dark theme + brand tokens
│   │   └── types/          # Hand-maintained schema types
│   └── supabase/           # migrations/ + functions/ (the "backend")
└── demo-video/             # Remotion project for the demo video
    ├── src/
    │   ├── GritsaDemo.tsx  # Composition: 7 scenes + transitions + audio
    │   ├── Root.tsx        # Composition registration (1920×1080, 30fps)
    │   ├── tokens.ts       # Design tokens mirrored from portal theme
    │   ├── ui.tsx          # Reusable primitives (GlassCard, GradientButton, ...)
    │   └── scenes/         # Title, Login, Dashboard, Timesheet, Leave, Manager, Outro
    ├── public/
    │   ├── voiceover/      # Per-scene narration WAVs (OpenRouter TTS)
    │   └── music/          # Background music track
    ├── scripts/            # Python helpers: TTS generation, PCM→WAV wrapping
    └── out/                # Rendered video + verification stills
```

> **Note:** the root `index.html` and `assets/` are committed build artifacts produced by the
> `portal-app` build (Vite writes them to the repo root so GitHub Pages can serve the SPA).
> Edit source under `portal-app/` and rebuild — never edit the root files directly.

---

## Getting Started

Requirements: **Node 20+** and Python 3 (only for regenerating voiceover).

```bash
# Portal app
cd portal-app
npm install
npm run dev        # Dev server at http://localhost:5173 (talks to LIVE production Supabase)
npm run build      # tsc -b && vite build — writes output to the repo root
npm run lint       # eslint

# Demo video
cd demo-video
npm install
npm run dev        # Remotion Studio preview at http://localhost:3000
npm run lint       # eslint + tsc
```

> ⚠️ **The dev server hits production.** There is no staging Supabase project — a local
> `npm run dev` reads and writes real company data. Use a throwaway account and be deliberate
> about anything that mutates payroll, leave balances, or user roles.

### Deploying the portal

Two paths produce identical output (see `AGENTS.md` for details):

- **Path A — CI builds:** push `portal-app/**` changes to `main`; GitHub Actions builds and
  commits the artifacts.
- **Path B — build locally:**
  ```bash
  ./build-and-deploy.sh
  git add -A && git commit -m "..." && git push origin main
  ```

Supabase migrations and Edge Functions are deployed manually with `npx supabase@latest`
(see `docs/deployment.md` and `docs/edge-functions.md`).

---

## Demo Video

The video is a Remotion composition (`GritsaDemo`) assembled from seven scenes joined with
fade/slide transitions, with per-scene voiceover and a ducked music bed.

### Preview & render

```bash
cd demo-video
npm run dev                                        # Remotion Studio (live preview)
npx remotion render GritsaDemo out/gritsa-demo.mp4 # Full render
npx remotion still GritsaDemo out/check.png --frame=200   # Single-frame still
```

### Scene breakdown

| # | Scene | Source | What it shows |
|---|---|---|---|
| 1 | Title | `scenes/TitleScene.tsx` | Gritsa logo + tagline cold-open with glow blobs |
| 2 | Login | `scenes/LoginScene.tsx` | Glassmorphism sign-in card, animated typing, gradient button |
| 3 | Dashboard | `scenes/DashboardScene.tsx` | Welcome header, stat cards, projects, quick actions |
| 4 | Timesheet | `scenes/TimesheetScene.tsx` | Month picker, day-by-day table, submit flow |
| 5 | Leave request | `scenes/LeaveScene.tsx` | Balance stats, Apply Leave modal, status badges |
| 6 | Manager approval | `scenes/ManagerScene.tsx` | Pending requests queue, one-click approve |
| 7 | Outro | `scenes/OutroScene.tsx` | Logo, tagline, closing card |

### Audio

- **Voiceover:** one WAV per scene in `public/voiceover/`, generated with OpenRouter TTS via
  `scripts/generate_voiceover.py` (raw PCM responses are wrapped into WAV headers by
  `scripts/pcm_to_wav.py`). Scene durations in `GritsaDemo.tsx` are sized to fit each clip.
- **Music:** `public/music/cand3.mp3` plays across the whole timeline at low volume and
  **ducks automatically** under each narration window, with fade-in/out at the ends.

The storyboard and screen-by-screen visual analysis that drove the video live in
[`docs/demo-video-storyboard.md`](docs/demo-video-storyboard.md).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Portal frontend** | React 19, TypeScript, Vite, Chakra UI v2, Framer Motion, React Router 7, TipTap (rich text), vite-plugin-pwa + Workbox |
| **Backend** | Supabase (Postgres + RLS, Auth, Storage), Edge Functions (email via Resend, document proxy) |
| **Hosting** | GitHub Pages (custom domain, SPA routing via `404.html` redirect), GitHub Actions CI |
| **Demo video** | Remotion 4, @remotion/transitions, @remotion/google-fonts, TypeScript |
| **Video audio pipeline** | Python 3 (OpenRouter TTS → PCM → WAV), MP3 music bed with frame-level ducking |
| **Tooling** | ESLint 9 (flat config), TypeScript strict mode, Prettier (demo-video) |
