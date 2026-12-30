# Study OS

A local-first exam revision workspace with an editorial warm dark olive-and-amber interface, responsive layouts, accessible interactions, and a complete motion system honoring reduced-motion preferences.

## Run

Use Node.js 22 or newer.

```sh
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The server binds to `0.0.0.0:3000` (override with `PORT`).

## Checks

```sh
npm run lint
npm run build
npm run preview
```

`lint` and `build` run `node --check` syntax validation on `server.js`, `app.js`, `data.js`, `model.js`, `views.js`, and `vendor/lucide.js`.

## Key Features

- **Overview**: Balanced dashboard combining next exam countdown, focus block launch CTA, daily agenda, pinned subjects quick access, daily progress against target, upcoming schedule, and honest revision totals.
- **Daily plan**: Time-blocked revision sessions with a sleek progress meter, session confirmation (manual actual minutes), schedule edits, and an origin-aware context menu per row.
- **Exam calendar**: Official timetable in `Africa/Tunis` with **Day / Week / Month** segmented views, gliding active indicator, color-coded subject dots, and exam detail modals.
- **Subjects**: Subject cards and detail pages with pin/favorite toggles (persisted locally to Overview quick access), editable notes, linked exams, and revision progress bars.
- **Focus timer**: Recoverable deadline-based timer (`45 min` default, adjustable `25–60 min`), configurable break length (`15 min` default), linked study session selector, **Focus mode** (`Esc` to exit), and sound alert toggle. Timer completion never auto-marks a session done.
- **Progress & review**: Planned vs. confirmed minutes bar chart (Chart.js + accessible data table), per-subject progress bars, daily reflections, and mistake log.
- **Expandable search**: Click Search or press `/` to filter subjects, exams, and revision sessions with live dropdown results and keyboard navigation.
- **Settings & data**: Light/dark theme, sound alert, **Reduce motion** switch, velocity-tilt focus duration slider (`25–60 min`), break & daily target (`60–600 min`) controls, progressive JSON backup export, async-validated JSON import preview, and hold-to-confirm progress reset (with keyboard confirmation dialog fallback).

## Data Invariants & Local Storage

- Canonical timetable, subjects, and exams live in `data.js`. All dates and times use `Africa/Tunis`.
- `op` (`Optique`, alias `Électricité générale I`) and `el` (`Électrostatique`, alias `Électricité générale II`) preserve confirmed course mappings.
- `pr` (`Algorithmique & programmation`) appears on `Tue 12 Jan 2027, 14:00–15:30` as an exam-only event with **0** revision sessions and an attendance reminder.
- `tc` (`Tech de communication`) preserves its editable mapping note with no separate exam or revision sessions.
- All data stays in `localStorage` on this device (`study-os-v4` schema, backward-compatible with optional `favorites`, `breakMinutes`, `dailyTargetMinutes`, and `reducedMotion` fields). No cloud backend or external accounts are used.

## Project Layout

- `index.html` — Entry point, metadata, and Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono`).
- `styles.css` — Design tokens, dark/light themes, responsive layouts, and motion styles.
- `data.js` — Canonical subjects, exams, and revision sessions.
- `model.js` — Dates, totals, validation, backup normalization, and deadline-based timer recovery.
- `views.js` — Screen templates and reusable UI components.
- `app.js` — Routing, state persistence, interactions, Chart.js lifecycle, and motion controllers.
- `vendor/` — Locally bundled `lucide.js` (45 icons) and `chart.umd.js`.
- `server.js` — Minimal Node built-in HTTP static server bound to `0.0.0.0:3000`.
- `DESIGN_RESEARCH.md` — Typography, open-source component attributions, and Motion System table.
- `BUILD_LOG.md` — Summary of completed changes, verification results, and limitations.
