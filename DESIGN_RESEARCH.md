# Design Research, Reused Components & Motion System

## Typography & Palette Direction

- **Display serif** · [Fraunces](https://fonts.google.com/specimen/Fraunces) (optical-size variable serif, Google Fonts, SIL Open Font License 1.1) for editorial page titles.
- **UI sans** · [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts, SIL Open Font License 1.1) for interface labels, cards, tables, and body copy.
- **Monospace** · [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) (Google Fonts, SIL Open Font License 1.1) for `tabular-nums` clocks, countdowns, exam timestamps, timer digits, and numeric inputs.
- **Color identity** · Preserved warm dark olive-charcoal canvas (`#141612`), layered olive surfaces (`#1a1d17` / `#20231d` / `#292d24`), burnished amber accent (`#e9b75e`), and muted sage rest accent (`#a7bc91`), paired with a warm paper light theme (`#f4f3ec` / `#fffef8`).

## Reused Open-Source Components

### Lucide (`lucide-static@1.97.0`)
- Repository & docs · [Lucide](https://github.com/lucide-icons/lucide) · [Icons](https://lucide.dev/icons/)
- License · ISC license, with an additional MIT notice for Feather-derived icons.
- Reuse · 45 SVG paths are bundled locally in `vendor/lucide.js` and rendered through a shared SVG wrapper in `app.js` without a runtime icon loader.

### Chart.js (`chart.js@4.6.4`)
- Repository & docs · [Chart.js](https://github.com/chartjs/Chart.js) · [Vertical Bar Chart](https://www.chartjs.org/docs/latest/samples/bar/vertical.html)
- License · MIT license (includes `@kurkle/color@0.6.6`, MIT).
- Reuse · `vendor/chart.umd.js` renders planned vs. confirmed study minutes on **Progress & review** alongside tooltips and an equivalent accessible HTML table.

### Pomodoro focus timer recovery
- Repository & docs · [Pomodoro & Focus Timer](https://github.com/mjibulu/pomodoro-focus-timer)
- License · MIT license.
- Reuse · Deadline-based remaining-time calculation in `model.js` adapts `recoverPomodoroSchedule`. Finishing a block never auto-marks a study session complete; the student confirms actual minutes.

---

## Motion System

All motion uses CSS tokens defined in `styles.css` (`--ease: cubic-bezier(.16,1,.3,1)`, `--spring: cubic-bezier(.34,1.32,.64,1)`, `--quick: 160ms`, `--settle: 240ms`). Every motion pattern honors both the operating system `prefers-reduced-motion: reduce` media query and the in-app **Reduce motion** switch (`document.documentElement.dataset.motion="reduced"`).

| Pattern | Component / Location | Purpose | Duration / Easing | Reduced-Motion Alternative | Verified States |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Route Enter** | `#main` on hash navigation | Soft vertical fade-in signaling view transition | `240ms` `--ease` | Immediate swap, no transform | All 7 routes |
| **Tap Pill Glide** | `.segmented-control .segment-indicator` (Exam calendar `Day / Week / Month`, Focus timer `Focus / Break`) | Spatial continuity when changing views/modes | `260ms` `cubic-bezier(0.34,1.32,0.64,1)` (Web Animations API, fractional `getBoundingClientRect` positioning, font-ready & resize sync, cancels stale animations) | Instant snap to active button | `Day`, `Week`, `Month`, rapid switching, `Focus`, `Break` |
| **Toggle Squash** | `input[type="checkbox"][role="switch"]` | Tactile confirmation on Light theme, Sound alert, Reduce motion | `220ms–260ms` `--spring` scaleX/scaleY squash | Instant thumb move | Dark/Light, Sound, Reduce motion |
| **Magnetic Primary CTA** | `.button.primary.magnetic` (Overview focus CTA, Focus timer Start/Pause) | Subtle pointer attraction on fine-pointer desktops (±5px, rAF-throttled) | Passive `pointermove` + rAF return | Disabled on touch & reduced motion | Hover & leave on desktop |
| **Liquid Heart** | Subject cards & Subject detail pin button | Fill-up confirmation when pinning/unpinning priority subjects to Overview | `380ms` `--spring` `clip-path` + `340ms` pop | Instant filled/unfilled state | Pin, unpin, reload persistence |
| **Expandable Topbar Search** | `.search-expand` (`/` shortcut) | Reveals live search bar & dropdown without navigating away | `220ms` `--ease` width/opacity | Instant reveal | Open, type `"Optique"`, keyboard Arrow/Enter, Escape close, mobile `390px` |
| **Origin-Aware Context Menu** | Daily plan session `row-more` trigger | Viewport-clamped popover anchored to the clicked button | `160ms` `--ease` pop + Arrow/Home/End/Escape nav | Instant show/hide | Open, keyboard focus, edge clamp |
| **FLIP Shared-Element Transition** | Subject card → Subject detail page | Connects list item geometry with detail panel | `310ms` `--ease` transform/opacity | Instant navigation | Click Optique card → Subject detail |
| **Stage the Focus** | Focus timer `Focus mode` toggle (`body.focus-mode-active`) | Softly dims sidebar/topbar/side panel and centers the timer dial | `320ms` `--ease` elevate (`translateY(-48px) scale(1.02)`) | Dims chrome with no blur/scale motion | Enter via button, exit via pill or `Esc` |
| **Blur Icon Crossfade** | Focus timer Start/Pause button (`.icon-swap`) | Soft crossfade between play and pause icons | `180ms` `--ease` | Instant icon swap | Idle, running, paused |
| **Velocity-Tilt Slider Tooltip** | Settings Focus duration slider (25–60 min) | Dynamic tilt (`--tilt`) responding to horizontal pointer velocity dx/dt | `140ms` `--spring` | Upright static tooltip | Drag to 50m, numeric sync, save |
| **Button-to-Progress Export** | Settings `Download backup` (`data-stage`) | Clear feedback through `idle → preparing → ready → downloaded` | Timed stages + subtle pulse | Text state update without pulse | Real JSON download verified |
| **Skeleton Handoff** | Settings `Import backup` confirmation modal | Shows calm loading placeholder during async JSON validation before real summary | Shimmer / fade | Static loading copy | Backup validation & cancel |
| **Hold-to-Confirm Reset** | Settings `Reset progress` (2s press-and-hold) | Prevents accidental deletion of completed study logs | Linear 2s fill bar, cancels on early release | Immediate confirmation dialog via keyboard | Early-release cancel preserved count |
| **Rubber-Band Mobile Drawer** | Sidebar navigation (`≤900px`) | Touch drag resistance & spring settle | `240ms` `--ease` | Instant open/close | Mobile `390×844` |
| **Pulse to Confirm Success** | Post-save confirmation buttons & toasts | Reinforces saved edits without intrusive modals | `220ms` `--ease` | Instant confirmation toast | Settings save, export completion |
