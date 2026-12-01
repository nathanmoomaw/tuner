# Tuner

A simple, ad-free, distraction-free web-based musical tuner. Primarily for personal use.

## Stack
- Vite + React
- Web Audio API (mic input, pitch detection)
- Capacitor (iOS + Android native wrapper)
- npm as package manager

## Core Concepts

### Pitch Detection
- Real-time microphone input via Web Audio API
- Accurate pitch detection algorithm (autocorrelation or similar)
- Display detected note, cents sharp/flat, and frequency in Hz

### Tuning Modes
- Standard chromatic tuner
- Guitar (standard, drop D, open tunings, etc.)
- Bass, ukulele, violin, and other string instruments
- Custom/arbitrary reference pitch (A4 = 432 Hz, 440 Hz, etc.)
- Support for all common temperaments (done: Equal, Werckmeister III, Young 1799; table in `src/lib/pitchDetection.js`)
- Pitch-history/health copy must follow `PITCH_NOTES.md` (sourced, caveated; no 432/Solfeggio myths)

### Design Direction
- Clean, minimal, zero distractions
- No ads, no popups. Analytics via Google Tag Manager (GTM-M5GKBML2, added 2026-09-22) is the one exception — usage measurement only, no ad tech loaded through it
- Large, readable display — works well on a music stand or propped-up phone
- Dark theme by default
- Colorful graphic display to fill screen, geared towards mobile use

## Hosting & Deployment
- Production: tuner.obfusco.us (deploys on push to `main`)
- Dev: tuner-dev.obfusco.us (deploys on push to `dev/*` branches)
- S3 static hosting + CloudFront CDN + Route 53 DNS
- Prod CloudFront distribution: E36G6MIWPKYAOW
- Dev CloudFront distribution: EUQIKHPXMBWL9
- IAM user: github-actions-moomaw
- GitHub Actions workflow: `.github/workflows/deploy.yml`

## Native App
- Bundle ID: `us.obfusco.tuner`
- Capacitor wraps the Vite build output (`dist/`)
- Build native: `npm run build && npx cap sync`
- Open in Xcode: `npx cap open ios`
- Open in Android Studio: `npx cap open android`
- iOS permissions in `ios/App/App/Info.plist`
- Android permissions in `android/app/src/main/AndroidManifest.xml`
- Status: scaffolded, needs Apple + Google developer accounts for publishing

## Git Workflow
- Follows the global default git workflow (`~/.claude/CLAUDE.md`) — push after every commit, keep CLAUDE.md/DEVLOG.md/ROADMAP.md updated, `gh auth` HTTPS. Branch conventions below are project-specific.

### Branch Conventions
- Dev branches follow `dev/vX.Y` versioning (e.g. `dev/v1.1`)
- Any push to `dev/*` auto-deploys to tuner-dev.obfusco.us
- When ready, merge to `main` via PR — this deploys to production
- Current active dev branch: `dev/v2`
- `todos.md` — personal action items (app store signups, etc.)
