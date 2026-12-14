# Programmatic Video Generation Playbook (Remotion)

> Lessons learned building the Gritsa Employee Portal demo video (`demo-video/`,
> storyboard in [`demo-video-storyboard.md`](demo-video-storyboard.md)).
> A practical guide for the next programmatic video: checklists and gotchas, not essays.

---

## 1. Planning — storyboard first, tokens second

- **Write the storyboard before any code.** Scene list, per-scene durations, on-screen
  action, transitions, assets. See `docs/demo-video-storyboard.md` for the format.
- **Read the source app's theme and encode it in `tokens.ts` before writing a single
  scene.** `demo-video/src/tokens.ts` mirrors `portal-app/src/theme.ts` by hand:
  colors (bg, glass, border, text tiers, brand purple/blue, status colors, gradient),
  font stack, radii, FPS. Every scene imports from it — no hardcoded hex anywhere.
- **Build shared UI primitives next** (`demo-video/src/ui.tsx`): `Glows`, `GlassCard`,
  `Input`, `GradientButton`, `AppHeader`, `AppBg`, `Logo`. Scenes compose primitives;
  they never restyle raw divs. This is what makes the recreation look like the real app.
- Derive assets from the repo (e.g. `public/gritsa-logo-light.svg` = repo logo with dark
  text stops flipped to white for the dark background).

## 2. Dark-theme contrast pitfalls

**The bug we hit:** scene components never set a `color`, so text inherited the browser
default **black** on the `#0a0a0a` background. Tokens were correct; inheritance was not.

- Set `color` **once at the root container** so everything inherits light text:
  - `AppBg` in `demo-video/src/ui.tsx` sets `color: colors.text` on its `AbsoluteFill`
    (scenes using `AppBg` inherit automatically).
  - Scenes that don't use `AppBg` (Title, Login, Outro) must set `color` on their own
    root `AbsoluteFill`.
- Same rule for any overlay chrome: `AppHeader` sets `color: colors.text` explicitly.
- **Verify with pixels, not eyeballs.** Render test stills and inspect peak values:
  ```bash
  cd demo-video
  npx remotion still GritsaDemo out/check.png --frame=200
  ```
  Expected on this theme: primary text peaks at **255** (pure white), secondary
  (`rgba(255,255,255,0.7)`) around **182**, background near **10**. Do this per scene.

## 3. Composition structure

- One `<Composition>` (`GritsaDemo` in `demo-video/src/GritsaDemo.tsx`), scenes as
  `TransitionSeries.Sequence` children with `TransitionSeries.Transition` between them.
- Transitions: `fade()` for scene-type changes (title, login, outro), a custom
  **slide-from-right** presentation for app-screen navigation (mimics SPA routing).
  15-frame (0.5s) `linearTiming` overlaps.
- **Constraint:** `TransitionSeries` only accepts Sequence/Transition children.
  Audio tracks must be **siblings outside it** — see `MusicTrack` rendered before
  `<TransitionSeries>` in `GritsaDemo.tsx`. Nesting an `<Audio>` inside the series
  breaks the render.
- Per-scene voiceover `<Audio>` *does* live inside each `TransitionSeries.Sequence`
  (that's fine — it's inside a Sequence, not directly in the series).
- Drive all animation from `useCurrentFrame()` within each scene so scene durations can
  change without breaking beats; keep scene-internal timings relative or verified
  against the final duration.

## 4. Voiceover / TTS pipeline (the big one)

Flow: `scripts/generate_voiceover.py` → POST per scene → raw PCM → WAV in
`demo-video/public/voiceover/NN-name.wav` → `<Audio>` per scene in `GritsaDemo.tsx`.

- **Endpoint:** `POST https://openrouter.ai/api/v1/audio/speech`
  - model `heygen/heygen-voice-1-turbo:free`, voice `nadine`,
    `response_format: "pcm"`, `provider: {"only": ["heygen"]}`
  - returns **raw PCM** (16-bit mono), no container — you must wrap it into WAV yourself
    (`pcm_to_wav()` in `generate_voiceover.py`, or `scripts/pcm_to_wav.py`).
- **⚠️ Sample rate lives ONLY in the response `Content-Type` header** — e.g.
  `audio/pcm;rate=44100;channels=1`. **Parse it; never hardcode it.**
  We hardcoded 24kHz in the WAV header while the stream was 44.1kHz → every clip played
  at 24000/44100 ≈ **0.54× speed** ("slowed-down, unnatural" voice). One-line fix:
  ```python
  ctype = resp.headers.get("Content-Type", "")
  rate = 44100  # fallback only
  for part in ctype.replace(";", " ").split():
      if part.startswith("rate="):
          rate = int(part.split("=")[1])
  ```
  Symptom to recognize: clip durations exactly `expected × (header_rate/actual_rate)`.
- **⚠️ NEVER time-compress TTS audio with hand-rolled WSOLA/DSP.** An early attempt
  compressed clips up to 2.3× to fit fixed scene durations — the voice came out garbled
  and robotic. The fix was to **delete the DSP entirely** and fit the video to the audio:
  1. Generate clips at native speed.
  2. Measure each clip: lead-in silence, speech end; trim trailing silence, keep ~0.3s tail.
  3. Size each scene to **clip duration + ~0.6s breathing room** (`SCENES` table in
     `GritsaDemo.tsx` documents the per-clip durations → frame counts).
  4. Recompute total frames in `Root.tsx` (sum of scenes minus transition overlaps).
- Keep narration lines short (one or two sentences per scene) — long lines force long
  scenes and drag the pacing.
- No ffmpeg on this machine — Python `struct`-based WAV wrapping is the house pattern.

## 5. Background music

Pattern from `GritsaDemo.tsx` (`MusicTrack` + `musicVolume`):

- Music is a **sibling `<Audio>` outside `TransitionSeries`** (see §3 constraint).
- **Volume callback, not a static level:**
  - base volume **0.22**, ducked to **0.07** while narration is audible
  - **12-frame ramps** between the two levels so there are no audible steps
  - fade-in over the first ~1s, fade-out over the last ~3s of the timeline
- Ducking windows are **global frames** `[start, end]` per scene, derived from each
  clip's measured lead-in/speech-end offset by the scene's global start frame
  (cumulative durations minus transition overlaps) — see `DUCK_WINDOWS` in
  `GritsaDemo.tsx`. **Recompute these whenever scene durations change.**

## 6. Verification checklist

Run in order; don't skip the pixel/audio checks — two of these bugs shipped once.

- [ ] `npm run lint` in `demo-video/` is clean (eslint + tsc)
- [ ] Render per-scene test stills (`npx remotion still GritsaDemo out/check.png --frame=N`)
      and pixel-inspect: primary text peaks 255, secondary ~182, bg ~10 (§2)
- [ ] WAV headers declare the correct sample rate (parse, don't assume — §4)
- [ ] Audio present in the render: file size jumps vs. a video-only render; inspect the
      MP4 atoms for an `mp4a` track alongside `avc1`
- [ ] Full render: `npx remotion render GritsaDemo out/gritsa-demo.mp4`
- [ ] `open demo-video/out/gritsa-demo.mp4` — final human check (speed, sync, ducking)

## 7. Workflow order

```
1. Storyboard            docs/demo-video-storyboard.md
2. tokens.ts + ui.tsx    mirror the app theme, build primitives
3. Scenes                compose primitives; animation via useCurrentFrame()
4. Voiceover FIRST       scripts/generate_voiceover.py  (rate from header!)
5. Fit video to audio    measure clips → scene durations = clip + 0.6s
6. Music + duck windows  recompute DUCK_WINDOWS from final timings
7. Stills + lint         contrast check per scene
8. Full render           npx remotion render GritsaDemo out/gritsa-demo.mp4
9. Listen + watch        open out/gritsa-demo.mp4
```

Keep the pipeline scripts reusable in `demo-video/scripts/`:
`generate_voiceover.py` (TTS → WAV, rate parsed from the header) and `pcm_to_wav.py`
(standalone PCM → WAV wrapper). Clip measurement (lead-in / speech-end) was done with
ad-hoc Python; if you regenerate narration, promote it to a `measure_voiceover.py`
script so scene sizing and `DUCK_WINDOWS` stay reproducible.
