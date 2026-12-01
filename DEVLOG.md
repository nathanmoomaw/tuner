# Devlog

## 2026-11-30 — Historical temperaments (Werckmeister III, Young 1799) + PITCH_NOTES.md

- **Temperament mode**: `TEMPERAMENTS` table in `pitchDetection.js` (per-pitch-class cent offsets from 12-TET, root C). `frequencyToNote()` takes a temperament, re-anchors offsets to A so A4 always lands on the reference pitch, and picks the nearest *tempered* target (checks ET-nearest note ± 1, since offsets can move a boundary). Chord mode stays ET (names only)
- **UI**: select under the cents sphere in Note mode. First tried it in the header: it forced a wrap at every width (header is one row ≥375px), so moved it out
- **PITCH_NOTES.md**: caveated source for any future 432 Hz / Solfeggio / temperament copy: the 43-patient 432-vs-443 Hz RCT (PMC11755923) with its limits, 440 Hz "Nazi pitch" myth debunked, Solfeggio = Puleo 1974 numerology, "Bach used ET" myth. No such copy exists in the app yet, so nothing to replace
- Verified: A4 reads 0¢ in every temperament; ET C4 reads −12¢ in Werckmeister III and a C raised 11.7¢ reads 0¢. Playwright: header unchanged at 360/375/1024, select fits, no horizontal scroll

## 2026-11-30 — Fix false E readings: note-change confirmation now needs consecutive frames

- **Root cause (useTuner.js, not the detector)**: the note-change counter only reset when a *different* candidate appeared, never when the current note was re-detected or a frame was silent. Stray wrong frames interleaved with the right note (A2 → its 3rd harmonic E4 during pick attack/decay) kept adding up until the display flipped to E. It also compared note *names*, so E2 ↔ E4 octave errors needed no confirmation at all
- **Fix**: confirmation keyed by MIDI note; counter resets when the current note is seen again or on a silent/unclear frame, so a change needs N truly consecutive frames (3, or 6 for jumps > 7 semitones, was 5). Dropped unused `lastNoteRef`
- Checked `pitchDetection.js` with a synthetic-string harness (all 6 strings × 5 harmonic profiles incl. missing fundamental, inharmonicity, noise, 8192 buffer): 1200/1200 correct, so the detector was left alone

## 2026-09-22 — Add Google Tag Manager (GTM-M5GKBML2)

- Added GTM snippet to `index.html` head + body — since there's one shared `index.html` built for both `main` and `dev/*` branches, this covers prod and dev in a single edit
- This directly contradicted the "no tracking" line in CLAUDE.md's Design Direction section, so flagged it to the user before implementing rather than silently landing it. Confirmed: analytics is in scope, ad tech/trackers are not. Updated CLAUDE.md and ETHOS.md to draw that line explicitly (GTM for usage measurement only, no ad networks or data selling)
- Also committed several build-artifact files that had been untracked for a while (`android/.claude/`, `android/app/debug/`, `android/app/release/` — output-metadata.json, baseline profile `.dm` files) per a DUMP.md request; no `.gitignore` currently excludes these, worth revisiting whether they should be ignored instead of tracked going forward

## 2026-09-21 — Add public Play Store listing path to todos.md

- The existing Android launch steps only covered the personal-use path (Internal testing track, skips public listing). Added a full "Android public listing (Production track)" section: closed testing gate (12 testers / 14 days, required for new dev accounts), store listing assets (icon, feature graphic, screenshots, descriptions), a real hosted privacy policy URL, full App content declarations, and the Production review/rollout steps — plus the ongoing `targetSdkVersion` maintenance requirement once public

## 2026-09-21 — Add MISSION.md

- New `MISSION.md`, matching the tone of `ETHOS.md`/`MYTHOS.md`: web is the permanent free home for Tuner, app store presence is a best-effort extension of that reach with no permanence guarantee since store policies/accounts/OS changes are outside this project's control

## 2026-09-11 — Shrink logo/controls responsively instead of wrapping header on phone widths

- Yesterday's fix let `.tuner-header` wrap to two rows on narrow phones to stop the logo breaking mid-word — worked, but on the user's actual phone (~390px CSS width) it wrapped even though there was visibly room, just not quite enough. Rather than wrap there, shrink to fit: `.tuner-header .logo` font-size and letter-spacing, `.header-controls` gap, and the A4 number input width all now use `clamp()` so they scale down smoothly on narrow viewports (desktop untouched — clamp maxes out at the original sizes)
- **Bug found along the way**: shrinking the A4 input to fit clipped its value to a single digit ("4" instead of "440") — Chrome's native number-input spinner arrows were eating the width. Hid them (`-webkit-inner/outer-spin-button`, `appearance: textfield`) rather than shrinking the input further; also frees a few more px for the fit
- Verified with Playwright across viewport widths: fits on one row down to 375px (iPhone SE/mini), still wraps (intentionally, as a fallback) below ~360px — no real phone width in between goes unhandled
- Rebuilt web assets, synced into the Android project, and rebuilt `app-debug.apk` so the native app reflects this

## 2026-09-10 — Android launcher icon, lock portrait, fix logo wrap on narrow screens

- **Launcher icon**: replaced the default Capacitor/Android-Studio placeholder icon with the actual tuner particle-sphere branding. Rendered the favicon's dot pattern at 1024×1024 via a headless-Chromium screenshot (ImageMagick's bundled SVG renderer produced blurry/blocky circles at this scale — no `rsvg-convert` on the machine, so Playwright's native SVG rendering was used instead) into `assets/icon-only.png`, `icon-foreground.png` (dots only, transparent, scaled to 0.85× to sit inside the adaptive-icon safe zone), and `icon-background.png` (the radial-gradient sphere backdrop). Ran `npx @capacitor/assets generate --android` to produce the full mipmap set (legacy + adaptive icon + round icon, all densities)
- **Portrait lock**: added `android:screenOrientation="portrait"` to `MainActivity` in AndroidManifest.xml — app no longer rotates to landscape
- **Logo wrap fix**: `.tuner-header` had no `flex-wrap`, so on narrow phone widths the flex-squeezed `<h1 class="logo">` could break between adjacent letter `<span>`s (browsers allow line breaks between inline-block boxes even without whitespace) — worst case, the trailing "r" wrapped to its own line. Added `flex-wrap: wrap` to `.tuner-header` (header-controls now drops to a second row instead of squeezing the logo) and `white-space: nowrap` + `flex-shrink: 0` on the logo so it can never break internally. Verified at 360px and 320px viewport widths with Playwright — logo stays on one line in both

## 2026-09-10 — Cut dev/v2 branch, add clickable logo → info modal

- Cut `dev/v2` from `main` (dev/v1.1 was fully merged, main had 10 newer commits) — replaces dev/v1.1 as the active dev-deploy branch
- Wrapped `ReactiveLogo` in a `.logo-btn` button; clicking it opens a new `InfoModal` component (`src/components/InfoModal.jsx`) with the favicon, a static "tuner" wordmark, tagline, and an "Android app coming soon" note — no store link yet since Google Play Console signup is still pending (see `todos.md`), link to be added once that's live
- Verified with a throwaway Playwright script against the dev server: click opens the modal, backdrop click closes it

## 2026-06-18 — Add CI build safeguards (lint gate + build verification)

- Added `check` job to deploy.yml that runs lint + build + verifies dist/index.html exists before any deploy job runs
- Deploy jobs now `needs: check` — if lint or build fails, neither prod nor dev deploys
- Upgraded Node 20 → 22 across all jobs (Node 20 deprecated on GitHub Actions runners)
- **Note**: current failures are AWS credential expiry — rotate `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` in repo secrets to fix

## 2026-06-18 — Remove "or press spacebar" hint from start screen

- Removed `.spacebar-hint` div from App.jsx and its CSS rule from App.css

## 2026-06-18 — Fix subharmonic check: stop E4 → A2 and similar false key reads

- **Root cause**: `>= bestPeak.value * 0.90` condition was too permissive — for a clean E4 (~0.97 NSDF), the A2 alias at lag×3 would also score ~0.94, which clears 90% and wrongly demotes E4 to A2
- **Fix**: changed both lag3 and lag2 checks to require `> bestPeak.value` (strictly stronger) — the true fundamental always has the highest NSDF, so the subharmonic should only win if it's genuinely more correlated
- This unbreaks E4 (high E string) while preserving the original E2→B3 correction for low string

## 2026-06-02 — Tighter pitch accuracy: fix false-key readings on high E string

- **Root cause**: subharmonic NSDF check had `SUBHARM_THRESHOLD = 0.65` — when MPM correctly detected E4 (329 Hz), the 3× lag check found A2 (110 Hz, which is the 3rd sub-harmonic) with NSDF ≥ 0.65 and incorrectly replaced the detection
- **Fix 1** (`pitchDetection.js`): raised `SUBHARM_THRESHOLD` from 0.65 → 0.82 AND added requirement that subharmonic NSDF must be ≥ 90% of original peak value — so a clear E4 at 0.95 is never overridden by a weak A2 at 0.70
- **Fix 2** (`useTuner.js`): large pitch jumps > 7 semitones (like E4 → A2 = 22 semitones) now require 5 confirmation frames instead of 3 — secondary defense against octave errors slipping through

## 2026-05-26 — Merged dev/v1.1 → main, shipped v1.1 to tuner.obfusco.us

- Updated CHANGELOG.md to include audio-reactive logo + Capacitor scaffold entries missing from initial v1.1 draft
- Merged via PR, deployed to production via CI/CD (GitHub Actions → S3 + CloudFront)

## 2026-05-26 — No-op dump: fullscreen already implemented, explanation of subharmonic pitch fix

- `startWithFullscreen` in App.jsx already triggers mobile fullscreen via touch detection — no code changes
- Explanation provided for the low-E pitch fix (subharmonic NSDF check in pitchDetection.js)

## 2026-05-25 — Orbiting ring fix: changed circle to ellipse to prevent canvas clipping

- **CentsSphere orbit ring**: was drawn as a circle at `sphereR * 1.45` radius which exceeded canvas height (`w * 0.55`), causing clipping at top and bottom; changed to an ellipse scaled from the equatorial ring (`rx * 1.2` × `ry * 1.2`) — fits within canvas and looks more 3D

## 2026-05-25 — v1.1: CentsSphere UX + pitch accuracy improvements

- **Directional arrows in CentsSphere**: ▲ above cents text when flat (tune up), ▼ below when sharp (tune down); hidden within ±2 cents of perfect pitch
- **Orbiting ring animation**: dashed ring orbits the CentsSphere clockwise when flat, counterclockwise when sharp; speed proportional to cents deviation, stops at 0
- **Fixed 'sharp' label clipping**: right-side label was being cut off at canvas edge on narrow screens; clamped x position to stay within bounds
- **Low-string pitch accuracy**: raised MPM CUTOFF from 0.93 to 0.95 + subharmonic NSDF check — if detected frequency > 150 Hz, verifies whether 2× or 3× longer lag has strong NSDF (≥ 0.65) and prefers that lower fundamental; fixes open low-E reading as B
- **Branch pattern shift**: `dev/vX.Y` replaces `nmj/wX` for dev branches; `dev/**` added to CI deploy trigger
- Created `CHANGELOG.md` and `todos.md` (personal action items)

## 2026-03-30 — Capacitor native app scaffold

- Added Capacitor for iOS + Android native app wrapping
- Bundle ID: `us.obfusco.tuner`
- iOS: Added `NSMicrophoneUsageDescription` to Info.plist
- Android: Added `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS` permissions
- Conditional fullscreen: skips Fullscreen API when running as native app (always fullscreen)
- Safe area insets via `env(safe-area-inset-*)` for notched devices
- Viewport `viewport-fit=cover` for edge-to-edge rendering
- Status bar configured dark to match theme (#111827)
- Splash screen configured with dark background
- Installed `@capacitor/status-bar` and `@capacitor/splash-screen` plugins
- Developer accounts (Apple + Google) still needed before publishing

## 2026-03-30 — Audio-reactive logo

- New ReactiveLogo component replaces static logo letters
- Each letter reacts to a different frequency band from the analyser
- Letters scale, rotate, and bounce based on audio energy
- Smooth lerp (0.3) prevents jarring transitions
- Falls back to static base transforms when not listening

## 2026-03-27 — Faster NoteWheel rotation

- Increased NoteWheel lerp from 0.04 to 0.07 for snappier response while staying smooth

## 2026-03-27 — Pitch accuracy and readability improvements

- Replaced basic autocorrelation with McLeod Pitch Method (NSDF) for much better pitch accuracy and fewer octave errors
- Added Hanning windowing to reduce spectral leakage in pitch detection
- Increased audio buffer from 4096 to 8192 samples for better low-frequency resolution
- NSDF clarity threshold set to 0.9 (normalized 0-1 scale, more meaningful than raw autocorrelation)
- Increased cents median window from 8 to 12 readings for smoother display
- Reduced analyser smoothing constant (0.8 to 0.6) for more responsive time-domain data
- Larger center note name in NoteWheel (0.20 to 0.24 of sphere size)
- Larger, bolder cents readout in NoteWheel (0.055 to 0.065, weight 600)
- Larger frequency display (0.04 to 0.045)
- Larger, bolder cents text in CentsSphere (14px to 16px, weight 600)

## 2026-03-26 — Roadmap: Native app

- Added native app store version with single-pay pricing to roadmap
- Routed from LIFE /pdump

## 2026-03-26 — Exit fullscreen on stop

- Stop button and spacebar now exit fullscreen on mobile
- Uses Fullscreen API `exitFullscreen()` with webkit fallback
- Checks `document.fullscreenElement` before attempting exit

## 2026-03-26 — Restore glow, remove specular highlight

- Restored radiating green glow on both spheres when near perfect pitch
- Restored shadowBlur glow behind front note on NoteWheel
- Removed specular highlight (white reflection spot) from both spheres — was hurting readability
- 3D body gradient, rim, and wireframe still intact

## 2026-03-26 — Sphere visual refinements

- CentsSphere now lights up with pulsing green rim when near perfect pitch (±5/±2 cents)
- Both spheres tint to match tuning hue — green when in tune, shifts toward red when off
- Removed radiating glow effects (shadowBlur, radial gradients) that were obscuring key/cents text
- Kept 3D appearance: body gradient, specular highlight, rim, wireframe all intact
- Note letters on NoteWheel now foreshorten horizontally based on sphere position
- Letters compress at edges and appear mirrored at the back — simulates text painted on sphere surface

## 2026-03-26 — Further jitter reduction

- Clarity threshold raised from 0.8 to 0.85 to reject noisier detections
- Note-change hysteresis: requires 3 consecutive detections of a new note before switching
- Switched from rolling mean to rolling median (8 readings) — immune to outlier spikes
- Added frequency display smoothing (6-reading average)
- Throttled state updates to ~20/sec instead of ~60 to reduce render churn

## 2026-03-26 — Tuning UX improvements

- Playful logo: each letter slightly rotated and offset for a fun, jumbled look
- Smoothed cents display: rolling average of last 5 readings eliminates jitter
- Reduced CentsSphere lerp from 0.12 to 0.06 for calmer sharp/flat gauge movement
- NoteWheel "in tune" glow: sphere pulses green when within ±5 cents, intensifies at ±2
- Front note grows slightly and gets a brighter glow when locked to pitch
- CentsSphere tick marks: more pronounced (longer, thicker), added ±5 cent ticks, cents labels on major ticks
- Three-tier tick sizing: center (14px, 2.5w), major/10s (10px, 1.8w), minor/5s (6px, 1.2w)

## 2026-03-25 — Mobile fullscreen on start

- Start button and spacebar now trigger fullscreen on mobile/touch devices
- Uses Fullscreen API with webkit fallback
- Only activates on touch devices (checks `ontouchstart` / `maxTouchPoints`)
- Desktop is unaffected — no fullscreen triggered
- Removes browser chrome on mobile, giving the ribbon the full viewport

## 2026-03-25 — Cap total outward displacement to prevent bottom overflow

- Combined twist + audio displacement is now clamped at headroom (viewport edge)
- Inward displacement remains unclamped so layers still spread apart naturally
- Prevents the bottom from going off-screen while keeping the colorful ribbon effect

## 2026-03-25 — Fix mobile ribbon collapsing to thin outline

- Root cause: maxExpand was clamping ALL displacement (twist + audio) to near-zero on mobile
- This collapsed all 14 layers onto the same line, losing the colorful ribbon effect
- Fix: only cap the audio expansion, not the Möbius twist displacement
- Twist displacement (which creates ribbon width/color spread) is now unclamped
- Audio expansion is capped to available headroom so it can't overflow the viewport
- Ribbon is now colorful and reactive on mobile again

## 2026-03-25 — Restore tall mobile ribbon (remove aspect ratio cap)

- Removed the ry ≤ 1.3×rx aspect ratio cap that was making the mobile ribbon too short
- Restored original proportions: rx=0.44w, ry=0.40h — tall on mobile, wide on desktop
- Hard expansion cap still prevents overflow on any screen
- This matches the earlier screenshots the user liked

## 2026-03-25 — Fix ribbon shape and overflow

- Restored original viewport-proportional sizing (rx=0.44w, ry=0.40h, baseWidth=0.035)
- Added aspect ratio cap: ry limited to 1.3× rx so mobile doesn't get a weird skinny oval
- Hard expansion cap at viewport edge prevents overflow on any screen
- Desktop: ribbon no longer passes through stop button (expansion is bounded)
- Mobile: proportional oval shape instead of elongated vertical ellipse

## 2026-03-25 — Restore original ribbon sizing with hard expansion cap

- Reverted to the viewport-fraction sizing that looked good on desktop (rx=0.44w, ry=0.34h)
- Replaced the 0.85 multiplier expansion cap with a hard mathematical cap
- maxExpand = remaining space from ellipse edge to viewport edge, so overflow is impossible
- Removed content-aware fixed-pixel approach that made the ribbon too small

## 2026-03-25 — Content-aware ribbon sizing

- Ribbon now sized to encircle the actual UI content area (~320×560px) rather than viewport fractions
- Fixed desktop issue where ribbon was too wide (rx was 44% of a wide monitor)
- Fixed mobile issue where ribbon top cut through note wheel
- Audio expansion capped at remaining space to viewport edge
- Consistent sizing across all screen sizes — ribbon wraps the content, not the viewport

## 2026-03-25 — Ribbon back to center + multicolored logo

- Reverted ribbon center to 50% (was wrongly shifted down to 58% on mobile)
- Simplified sizing: ry = 72% of max radius, remaining 28% reserved for audio expansion
- Hard cap on expansion makes overflow impossible on any screen
- Logo changed to lowercase "tuner" with per-letter rainbow colors in Roboto Mono
- Added Google Fonts import for Roboto Mono

## 2026-03-25 — Aspect-aware ribbon positioning for mobile

- Ribbon center now shifts based on screen aspect ratio: 58% on tall/portrait screens (>1.4:1), 52% on wide/desktop
- This pushes the ribbon well below the key area on mobile while staying centered on desktop
- ry computed from actual available space in both directions (min of above/below)
- Eliminates ribbon/key-area overlap on Pixel 7 and similar tall Android screens

## 2026-03-25 — Fix ribbon bottom cutoff on tall mobile screens

- Ribbon now uses 70% of available edge space for the base ellipse, reserving 30% for audio expansion
- Hard cap on expansion (`spaceToEdge - ry`) makes overflow mathematically impossible
- Increased margin to 40px for extra breathing room
- Capped ry at `h * 0.32` to prevent overly tall ellipses on narrow portrait screens
- Adjusted center to 53% (from 54%) for better balance

## 2026-03-25 — Shift ribbon center down to clear key area

- Moved ribbon ellipse center from 50% to 54% of viewport height
- Top of ribbon now clears the key area (note wheel + cents sphere)
- Increased ry back to 0.38 (from 0.34) since bottom is properly clamped
- Max expansion computed from distance to nearest edge for balanced containment

## 2026-03-25 — Fix ribbon overflow on mobile

- Reduced vertical ellipse ratio from 0.40 to 0.34 to prevent bottom overflow on tall screens
- Added 30px margin around the ribbon so it never touches viewport edges
- Capped max outward audio expansion (85% of remaining space to edge) so energetic audio can't push ribbon off-screen
- Ribbon stays fully visible on portrait mobile while still being large and responsive

## 2026-03-25 — Smoother note wheel + stop button repositioned

- Slowed NoteWheel rotation lerp from 0.1 to 0.04 for calmer, smoother transitions between notes
- Moved stop button sphere up with negative margin to avoid overlapping the visualizer ribbon
- Reduced stop button size (100px, 100 dots) to keep it compact and out of the way
- Removed unused flat stop-btn styles

## 2026-03-25 — Bigger ribbon + chaotic sphere buttons

- Increased ribbon base ellipse and width for larger visual presence
- Audio response boosted significantly (2.5x + 3x energy scaling vs previous 1.2x)
- Added global energy computation so ribbon reacts to overall audio intensity
- Restored Möbius twist displacement (signed) with `Math.max(0)` clamp to prevent inward contraction
- Particle spheres reverted to fibonacci distribution with heavy angular jitter (±0.6 rad)
- Added radial jitter (0.92–1.08) and y-axis noise for organic, chaotic dot placement
- Wider hue offset range (±40) and size variation (0.4–1.6x) for more visual chaos

## 2026-03-25 — Grid spheres, outward-only ribbon, sphere favicon

- ParticleSphere dots now arranged in a latitude×longitude grid pattern (more structured/gridlike)
- Reduced dot opacity and glow for more transparent appearance
- Visualizer ribbon audio modulation now pushes exclusively outward (away from center)
- Added high-frequency vibration on outer ribbon layers for energy feel
- Ribbon never contracts inward toward the key area
- Replaced favicon with particle sphere SVG (rainbow-colored dots on dark background)

## 2026-03-25 — Möbius ribbon visualizer + particle sphere buttons

- Rewrote Visualizer as a Möbius ribbon: 14 layered strokes tracing an elliptical path with a smooth 180° twist (`cos(t * π)`)
- Audio-reactive: frequency data modulates ribbon width per-segment with history smoothing
- Rainbow hue gradient across layers, trailing glow via semi-transparent fill
- New ParticleSphere component: fibonacci-distributed dots on a 3D sphere surface
- Rainbow-colored dots with depth-based sizing (back dots small/dim, front dots large/bright)
- Session-unique patterns via seeded PRNG (mulberry32) — each page load generates different arrangements
- Start button and stop button both use ParticleSphere with different seed offsets, sizes, and dot counts
- Slow rotation, gentle bob animation, ground shadow, subtle glow halos on front-facing dots
- Removed old StartSphere wireframe globe component

## 2026-03-25 — Sphere opacity + waveform edge bands

- Roughly doubled sphere body gradient opacity on both NoteWheel and CentsSphere
- Boosted specular highlights, rim glow, equator/meridian/latitude line visibility
- Redesigned visualizer: waveforms now render as ambient bands at top and bottom edges only
- Center of viewport is completely clear — no overlap with spheres or tuning UI
- Reduced waveform alpha (decorative, not competing with functional UI)
- Reduced amplitude to keep waveforms within their edge bands
- Soft linear gradient fades at band edges prevent hard cutoffs
- Removed old arch/center-fade approach in favor of edge-only rendering

## 2026-03-25 — Waveform encircle + sphere start button

- Increased waveform arch strength (0.24h) so waveforms fully encircle the key area without touching it
- Stronger center radial fade (0.98 opacity, 0.48 radius) for clean separation
- Start button replaced with animated 3D sphere: gently bobs up/down, slowly rotating globe wireframe
- Sphere has full 3D lighting (gradient body, specular, rim glow, ground shadow)
- Rotating meridians and latitude lines create living globe effect
- "Start Tuning" text rendered on sphere surface
- Hover/active scale transforms for tactile feedback

## 2026-03-25 — Waveform arch, viz toggle, 3D spheres

- Waveform now arches over and under the key area, clearing the center for readability
- Stronger center radial fade (0.92 opacity, larger radius) for mobile legibility
- Text-shadow on all UI elements over the visualizer for contrast
- Visualizer toggle button (wave icon) in header — easily turn waveform on/off
- Both spheres upgraded to full circular 3D bodies (not just orbit ellipses)
- Radial gradient lighting with top-left light source for realistic shading
- Added specular highlights, rim glow, ground shadows beneath both spheres
- Globe wireframe: longitude meridian + latitude lines on note wheel
- More dramatic depth scaling on notes (0.35-1.0 range vs 0.5-1.0)

## 2026-03-25 — Sphere skin + cents sphere

- Enhanced note wheel with 3D sphere skin: filled gradient body with directional lighting, specular highlight, rim light on orbit, inner latitude line for depth
- New CentsSphere component replaces the old flat CentsGauge
- CentsSphere: a smaller 3D sphere that rotates based on cents deviation
- Tick marks along the orbit from -50 to +50 cents, z-sorted for depth
- Glowing indicator dot at the reference point with tuning color (green→red)
- "flat"/"sharp" labels on sides, cents readout in center
- Smooth lerped rotation animation matching the note wheel style
- Removed old DOM-based gauge styles (gauge-track, gauge-needle, etc.)

## 2026-03-25 — Spherical note wheel visualization

- New NoteWheel canvas component: 12 chromatic notes arranged on a 3D-tilted elliptical orbit
- Sphere smoothly spins to the detected note with lerped animation
- Shortest-path rotation handles wrapping (B to C, etc.)
- Z-sorted rendering: front notes are large/bright, back notes are small/dim
- Active note gets colored glow (green=in tune, red=off) matching cents deviation
- Center displays note name, octave, cents, and frequency
- Reference triangle indicator at top of orbit
- Keeps existing CentsGauge below the wheel for precision tuning feedback
- Replaces the old flat text-based TunerDisplay

## 2026-03-25 — Deploy pipeline + visualizer redesign

- Deployed to tuner.obfusco.us (S3 + CloudFront + Route 53)
- Dev environment at tuner-dev.obfusco.us for nmj/* branches
- GitHub Actions CI/CD: auto-deploy on push to main or nmj/* branches
- IAM user github-actions-moomaw with scoped S3/CF permissions
- Redesigned visualizer: flowing rainbow waveform lines (matching reference art)
- Full viewport width, centered vertically behind the key display
- Radial gradient mask dims the center so note/chord info stays legible

## 2026-03-25 — Background audio visualizer

- Canvas-based frequency bar visualizer behind tuner UI
- Uses FFT byte frequency data from shared analyser node
- Bars color-mapped by frequency: warm (low) to cool (high) via HSL
- Subtle opacity (0.15–0.4) so it doesn't compete with the tuner display
- Responsive canvas with devicePixelRatio scaling
- Only renders when mic is active

## 2026-03-25 — Chord detection mode, spacebar control

- Added chord identification mode (Note/Chord toggle in header)
- FFT-based peak extraction with harmonic filtering for polyphonic detection
- Chord dictionary: major, minor, 7th, maj7, m7, dim, aug, sus2, sus4, 6th, m7b5, dim7, power chords
- Spacebar toggles start/stop for hands-free use
- Shared audio pipeline between tuner and chord modes

## 2026-03-25 — UX polish: persistent display, spectrographic colors

- Note persists on screen for 1.5s after signal drops (fades to stale state)
- Spectrographic color feedback: green when in tune, yellow/red as cents drift
- Colors applied to note name, gauge needle, and cents readout
- Removed "Listening..." text — gauge always visible to reduce layout jiggle
- Smooth transitions on all color and position changes

## 2026-03-25 — Core chromatic tuner implemented

- Built autocorrelation-based pitch detection engine
- Created `useTuner` hook for mic input via Web Audio API (getUserMedia)
- Chromatic tuner UI: note name, octave, cents gauge, frequency display
- Adjustable A4 reference pitch (default 440 Hz)
- Dark theme, minimal design, mobile-friendly layout
- Removed Vite scaffold boilerplate

## 2026-03-24 — Project created

- Scaffolded Vite + React project.
- Created GitHub repo and initial project docs.
