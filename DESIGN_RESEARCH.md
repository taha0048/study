# Reused components

## Lucide

- Repository and documentation · [Lucide](https://github.com/lucide-icons/lucide) · [Icons](https://lucide.dev/icons/)
- Source and license · Inspected `package/icons/*.svg` and `package/LICENSE` from `lucide-static@1.97.0`. The upstream [license](https://github.com/lucide-icons/lucide/blob/main/LICENSE) is ISC, with an additional MIT notice for Feather-derived icons.
- Reuse · Selected SVG paths are stored in `vendor/lucide.js` and rendered with a shared SVG wrapper. This keeps the icons consistent and avoids a runtime package loader.
- Attribution · `vendor/LUCIDE-LICENSE.txt` preserves both notices.

## Chart.js

- Repository and documentation · [Chart.js](https://github.com/chartjs/Chart.js) · [Bar chart demo](https://www.chartjs.org/docs/latest/samples/bar/vertical.html)
- Source and license · Inspected the bar controller source and the `chart.js@4.6.4` package, including `dist/chart.umd.js` and `LICENSE.md`. Chart.js is MIT licensed.
- Reuse · `vendor/chart.umd.js` is loaded locally on the progress screen. The chart shows planned and confirmed study minutes, with tooltips and an equivalent data table. Animation is disabled.
- Attribution · `vendor/CHARTJS-LICENSE.txt` preserves the MIT notice. The bundle includes the color utility, whose `@kurkle/color@0.6.6` MIT notice is in `vendor/KURKLE-COLOR-LICENSE.txt`.

## Pomodoro focus timer

- Repository and documentation · [Pomodoro & Focus Timer](https://github.com/mjibulu/pomodoro-focus-timer) · [Usage and screenshot](https://github.com/mjibulu/pomodoro-focus-timer#usage)
- Source and license · Inspected `src/lib/public-tools/pomodoro.ts` and `src/tool/PomodoroFocusTimerTool.tsx` alongside the repository’s MIT `LICENSE`.
- Reuse · The deadline-based remaining-time calculation in `model.js` adapts the recovery calculation from `recoverPomodoroSchedule`. Study OS stops at the end of a block and requires the student to confirm study time. It does not automatically record completed work.
- Attribution · `vendor/TIMER-LICENSE.txt` preserves the MIT notice.
