# Build Log

## Scope

Upgraded the imported Study OS application (vanilla ES modules, pure CSS, Node built-in HTTP server, `localStorage` persistence) to elevate visual craft, typography, layout hierarchy, responsive behavior, and tactile motion while preserving all working functionality and confirmed timetable invariants. No backend database, AI API, deployment, or public sharing was added.

## Summary of Changes

### Environment & Migration
- Removed unused `bun.lock`.
- Updated `server.js` to bind `0.0.0.0` on port `3000` (was `127.0.0.1:5173`).
- Installed `chart.js@4.6.4` and `lucide-static@1.97.0`; bundled `vendor/chart.umd.js` and `vendor/lucide.js` (45 icons).
- Fixed pre-existing `ReferenceError: examItem is not defined` in `app.js` by exporting `examItem` from `views.js` `createViews()`.
- Updated `package.json` `lint` and `build` scripts to run `node --check` on runtime JS modules.
- Added `.env.example` with `PORT=3000`. Removed the unused `STUDY_OS_BUILD` switch from `server.js` and `.env.example` because this project has no `dist/` build output.

### Visual, Data & Motion Upgrades
- **Typography & Tokens** (`index.html`, `styles.css`): Added `Fraunces` (display serif), `Plus Jakarta Sans` (UI sans), and `IBM Plex Mono` (`tabular-nums`), refined warm dark olive-charcoal (`#141612`) / burnished amber (`#e9b75e`) / muted sage (`#a7bc91`) palette and matching warm paper light theme (`#f4f3ec` / `#fffef8`), single-elevation depth, and zero-pill static metadata.
- **State & Preferences** (`model.js`): Added backward-compatible optional fields (`favorites`, `breakMinutes` 5–30, `dailyTargetMinutes` 60–600, `reducedMotion`) via `normalizeState()` and `validateBackup()`.
- **Views** (`views.js`):
  - Balanced Overview layout with Pinned subjects quick access, honest revision totals, and paired tablet (`768×1024`) `Daily progress` + `Coming up` cards.
  - Upgraded Exam calendar to **Day / Week / Month** with gliding indicator and color-coded subject dots.
  - Added expandable topbar search dropdown, Liquid Heart pin buttons on Subjects, Daily plan progress meter and row context menu trigger, Focus timer **Focus mode** (`Esc` to exit), and Settings controls (Reduce motion, velocity-tilt Focus duration slider 25–60 min, break & daily target form, progressive backup export, hold-to-confirm reset).
- **Interactions & Motion** (`app.js`): Implemented Route Enter, Tap Pill Glide (Web Animations API with fractional `getBoundingClientRect` positioning, stale-animation cancellation, resize & `document.fonts.ready` sync), Toggle Squash, Magnetic Primary CTA, Liquid Heart, Expandable Search (`/` shortcut), Origin-Aware Context Menu, FLIP Subject Card → Detail transition, Stage the Focus, Blur Icon Crossfade, Velocity-Tilt Slider Tooltip, Button-to-Progress Export, Skeleton Handoff backup preview, Hold-to-Confirm reset, Rubber-Band Mobile Drawer drag, and full `prefers-reduced-motion` + in-app reduced-motion parity.

## Visual & Functional Verification Results

Testing executed via headless Chromium (Playwright `1.58.2` executable `/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell`) against live `http://127.0.0.1:3000`:

- **Responsive matrix (Pass 1)**: 5 viewports (`1440×900`, `1280×800`, `768×1024`, `390×844`, `360×740`) × 7 routes = 35 checks — **0 horizontal overflows**, **0 console/page errors**.
- **Fixes verified across visual inspection passes**:
  - Pass 2: Tablet `768×1024` card pairing, `detail-grid` equal-height stretch, `focus-mode-active` dial vertical centering, mobile month event time truncation, `.inline-form .button` height alignment.
  - Pass 3: Search input selector specificity (`input#topbar-search-input` → `padding-left: 38px`) eliminating magnifier/text overlap on desktop and mobile.
  - Pass 4: Replaced `offsetLeft`/`offsetWidth` with fractional `getBoundingClientRect()` measurement, `getAnimations().forEach(a => a.cancel())`, and `document.fonts.ready` snap for `.segment-indicator` alignment. Measured `dx: 0, dw: 0, animations: 0` across Calendar `Day`, `Week`, `Month`, rapid `Day → Week → Month` switching, and Focus timer `Focus` / `Break`, and visually confirmed flush resting placement in dark and light themes (`0` console/page errors).
- **Functional assertions verified**:
  - Exam invariants: `pr` (`Algorithmique & programmation`) = `1` exam, `0` sessions; `op` alias = `Électricité générale I`; `el` alias = `Électricité générale II`.
  - Session completion updated logged progress (`0h 45m`).
  - Velocity-tilt slider tooltip synced to `50m`.
  - Hold-to-confirm reset early-release cancel preserved completed count (`1`).
  - Progressive JSON backup export downloaded `study-os-backup-2026-12-30.json` (`stage=downloaded`).
  - Reduced motion toggle set `data-motion="reduced"`.
  - Pin persistence across reload (`ci`: `true`).
  - Search `"Optique"` returned `14` results.
  - Row context menu opened cleanly.
  - Month exam detail modal opened cleanly.
  - Timer persisted across reload (`44:59 -> 44:59`).

## Limitations

- The imported repository did not include `scripts/` or `tests/` directories, so `npm test` and `npm run test:browser` reference missing files; `npm run lint` and `npm run build` perform `node --check` syntax verification instead.
- All data is stored locally in `localStorage`; there is no cross-device sync or authentication.
- Google Fonts load from `fonts.googleapis.com` with graceful local system font fallbacks when offline.
- The app has not been deployed or published.
