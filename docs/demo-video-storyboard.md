# Gritsa Employee Portal — Demo Video Analysis & Storyboard

> Prepared for a ~30–60s Remotion-built demo video (UI recreated programmatically, no screen recording).
> Remotion skill installed at `.claude/skills/remotion/` (entry: `SKILL.md`; sub-skills: `remotion-create`, `remotion-markup`, `remotion-multimedia`).

---

## 1. App Purpose & Key Screens/Flows Worth Showing

**What it is:** The **Gritsa Employee Portal** — an internal employee-management web app
(React 19 + TypeScript + Vite + Chakra UI + Supabase + Framer Motion, PWA-enabled, deployed to
GitHub Pages). It serves three audiences with role-gated features:

| Role | Capabilities |
|---|---|
| Employee | Profile + document uploads (PAN/Aadhaar), monthly timesheets, leave applications, expenses, policies |
| Manager | Leave approvals, team oversight, team timesheets |
| HR-Finance / Admin | User & role management, projects, org chart, holiday config, policy authoring (TipTap rich-text + signature pad) |

**Best demo-worthy screens/flows (chosen for visual clarity + narrative arc):**

1. **Login** (`/login`) — the most visually striking screen: dark glassmorphism card, purple/blue
   radial glow blobs, Gritsa logo. Perfect cold-open.
2. **Dashboard** (`/`) — "Welcome back, {name}!", 4 stat cards (Paid & Sick Leaves, National
   Holidays, Active Projects, Role), Your Projects list, Quick Actions buttons. Great "hub" shot.
3. **Timesheet** (`/timesheet`) — month/year selector + day-by-day table (day type + description),
   auto-filled approved leaves & national holidays, Save Draft / Submit / Undo, CSV download.
   The core "work" flow.
4. **Leave Management** (`/leaves`) — balance stats, "Apply Leave" modal (type, dates, reason),
   requests table with Pending/Approved/Rejected badges; national holidays auto-approve.
   Great for a satisfying "submit → approved" beat.
5. **Manager approvals** (`/manager`) — approve/reject team leave requests. Shows the
   multi-role story in one cut.

---

## 2. Visual Description of Each Screen (as evidenced by code)

### Global design system (`src/theme.ts`, `Layout.tsx`)
- **Dark-only theme** (`initialColorMode: 'dark'`), body bg `#0a0a0a`, white text.
- **Fonts:** Inter (headings + body).
- **Brand palette:** purple `#8b5cf6` (brand.500) → blue `#3b82f6` (accent.500);
  signature button gradient `linear-gradient(135deg, #667eea, #764ba2)` with hover lift
  (`translateY(-2px)` + shadow).
- **Glassmorphism everywhere:** cards `rgba(255,255,255,0.05)` bg, `blur(10px)` backdrop,
  `1px solid rgba(255,255,255,0.1)` border, `borderRadius: xl/2xl`.
- **Layout:** sticky top header (h=80px, translucent, bottom hairline) with Gritsa logo (h≈60px),
  ghost nav buttons (Dashboard, My Space, Timesheet, Expenses, Leaves, Holidays, Policies,
  + role-gated HR & Finance / Manager / Admin), and a user chip (Avatar + name + role +
  chevron). Content area full-width, px-8/py-8.

### Login (`Login.tsx`)
- Full-viewport `#0a0a0a`; two huge blurred radial glows: purple (top-right, 800px, 15% opacity)
  and blue (bottom-left, 600px, 15% opacity).
- Centered 440px glass card (`rgba(255,255,255,0.03)`, blur 20px, radius 2xl, deep shadow):
  Gritsa logo (85px), "Welcome Back" heading, "Sign in to your Gritsa account" subtext,
  Email + Password filled inputs (placeholder `you@gritsa.com` / `••••••••`),
  full-width gradient "Sign In" button, "Forgot password?" link, "Sign up" footer link.

### Dashboard (`Dashboard.tsx`)
- "Welcome back, {name}!" (size lg) + "Here's your overview" in whiteAlpha.700.
- Row of 4 stat cards: label (whiteAlpha.800), big number, help text — Paid & Sick Leaves,
  National Holidays, Active Projects, Role.
- Below: 2-column grid — "Your Projects" card (project name bold + description in inset
  `rgba(255,255,255,0.08)` rows) and "Quick Actions" card with gradient buttons
  "Fill Timesheet", "Apply for Leave" + outline "View Profile".

### Timesheet (`Timesheet.tsx`)
- Month/Year selects + status Badge (Draft/Submitted) + download icon button.
- Table: Day | Type (select: Full Day / Half Day / Leave / Holiday / Weekend) |
  Description (textarea). Approved leaves & national holidays auto-populate rows.
- Footer actions: "Save as Draft" (outline) and "Submit Timesheet" (gradient); submitted
  state shows "Undo Submission".

### Leave Management (`LeaveManagement.tsx`)
- Stat cards for balances (18 paid & sick / 10 national holidays per year).
- "Apply Leave" opens a modal: Leave Type select (Paid / Sick / National Holiday),
  From/To date inputs, Reason textarea, computed day count; gradient submit.
- Requests table with color-coded Badges: Pending (yellow), Approved (green), Rejected (red);
  National Holiday requests are auto-approved.

### Manager Dashboard (`manager/ManagerDashboard.tsx`)
- Team leave requests awaiting review with Approve (green) / Reject (red) actions,
  team member list and timesheet access.

---

## 3. Proposed Storyboard — ~45s Remotion Demo (1920×1080, 30fps ≈ 1350 frames)

**Narrative arc:** Sign in → see your world (dashboard) → do the work (timesheet) →
take a break (leave, approved) → manager approves → tagline outro.

| # | Scene | Duration | On-screen action & animation |
|---|---|---|---|
| 1 | **Title sting** | 0–4s (0–120f) | Black bg; purple/blue radial glows fade in & drift (like Login bg). "Gritsa" wordmark/logo scales 0.9→1 with spring; subtitle "Employee Portal" fades up. Glows pulse subtly. |
| 2 | **Login** | 4–10s (120–300f) | Glass card springs up (y+40→0, opacity). Email/password "type in" character-by-character (typewriter). Cursor moves to Sign In; button gradient shimmer sweep; press ripple → whole card scales down slightly & crossfades. |
| 3 | **Dashboard** | 10–20s (300–600f) | Header slides down; nav items stagger-fade left→right. "Welcome back, Aarav!" typewriter. 4 stat cards pop in with stagger (spring, 80ms apart); numbers count up (0→14, 0→8, 0→3). Projects list rows slide in; Quick Actions buttons fade up. Camera-free; use subtle scale-in per card. |
| 4 | **Timesheet** | 20–30s (600–900f) | Transition: dashboard slides left, timesheet slides in from right. Month select flips to "November 2026". Table rows cascade in; a day-type dropdown opens, picks "Full Day"; description text types into a row. "Submit Timesheet" button pulses; success toast ("Timesheet submitted ✓") slides in bottom-right, then out. |
| 5 | **Leave request** | 30–38s (900–1140f) | Cut to Leaves page; "Apply Leave" modal springs up centered (scale 0.95→1 + overlay fade). Type select → "Paid", dates fill, reason types "Family event". Submit → modal closes; new table row appears with **Pending** badge that morphs to green **Approved** (color tween + checkmark pop). Balance stat ticks 14→13. |
| 6 | **Manager approval** | 38–44s (1140–1320f) | Quick cut: same request row in Manager view; cursor clicks green "Approve"; row flashes green. Small floating avatar cluster of "team" to imply multi-role. |
| 7 | **Outro** | 44–50s (1320–1500f) | Everything fades to dark; logo centers; tagline "One portal. Every workflow." fades up; gradient underline draws left→right; glows reprise from Scene 1. End card: gritsa.github.io. |

**Total ≈ 50s** (trim Scenes 4/6 by 1–2s each for a 45s cut; drop Scene 6 for 30s).

### Transitions
- Prefer **slide + fade** between app screens (mimics SPA navigation), **spring scale** for
  modals/cards (matches Chakra/Framer-Motion feel of the real app), **crossfade** only for
  login→dashboard. No wipes/spins — keep it product-clean.

### Timing & motion language
- 30fps; use Remotion `spring()` for entrances (damping ~200, stiffness ~100 like the app's
  Framer-Motion feel), `interpolate()` for fades/slides; stagger children 60–100ms.
- Count-up numbers via `useCurrentFrame()` interpolation with rounded output.
- Typewriter effect: `slice(0, Math.floor(frame / 2))` on the string + blinking caret.

### Assets needed
| Asset | Source | Notes |
|---|---|---|
| Gritsa logo | `portal-app/src/assets/Gritsa-Logo-V2-Subtle.svg` (already in repo) | Use in title, header, outro. Check it renders on dark bg; may need a light variant. |
| Font: Inter | Google Fonts (`@remotion/google-fonts/Inter`) | Weights 400/500/600/700. |
| Icons | `@remotion/icons` or inline SVGs matching Chakra icons (chevron, download, hamburger, check) | Few needed; inline SVG is safest. |
| Favicon/PWA mark | `portal-app/favicon.ico`, `pwa-192x192.png` | Optional end-card mark. |
| No photos/video | — | Entirely vector/CSS-recreated UI; no external media required. |

### Remotion implementation notes
- Scaffold with the installed skill: see `.claude/skills/remotion/remotion-create/REFERENCE.md`
  for project setup and `.claude/skills/remotion/remotion-markup/REFERENCE.md` for
  composition/animation patterns (Sequence, spring, interpolate, AbsoluteFill).
- Build a shared `<AppChrome>` component (header + nav + glass card primitives) so every
  screen scene reuses the same design tokens from `theme.ts` (colors, radii, gradients) —
  keep a single `tokens.ts` mirroring the Chakra theme.
- One `<Composition>` per scene or a single composition with `<Sequence>`s (recommended:
  Sequences in one 1500-frame composition for easy timing tweaks).
- Render at 1920×1080/30fps; consider a 1080×1920 vertical variant later by parameterizing
  the layout scale.
