# Component research

Research was performed on 30 December 2026. Repository metadata, public source files, license files and the linked documentation were inspected. The implementation details actually reused are recorded in `DESIGN_RESEARCH.md`.

## Dashboard

[shadcn/ui dashboard](https://ui.shadcn.com/examples/dashboard) and its [sidebar documentation](https://ui.shadcn.com/docs/components/sidebar) show a persistent navigation shell and a responsive content region. The [dashboard page source](https://github.com/shadcn-ui/ui/blob/main/apps/v4/app/%28app%29/examples/dashboard/page.tsx) composes a sidebar, header, metric cards, chart and table. The repository’s MIT license was checked. Its Next.js, React and Tailwind composition would add a large stack to this empty project. Study OS uses an original layout focused on the agenda and next exam.

## Focus timer

[Pomodoro & Focus Timer](https://github.com/mjibulu/pomodoro-focus-timer) uses deadline-based recovery, manual phases and optional sound. Its source and MIT license were inspected. The README provides a screenshot and usage instructions, with no hosted demo listed. The [Pomofocus example](https://razvanbrb.github.io/Pomofocus/) provided a second view of timer and task controls. Study OS adapts the first project’s remaining-time calculation and keeps completion explicit.

## Calendar and time blocks

[FullCalendar demos](https://fullcalendar.io/demos) show month, week and list views. The [repository](https://github.com/fullcalendar/fullcalendar) and its MIT license were checked. The `@fullcalendar/daygrid@6.1.19` source registers separate day, week and month views through its core plugin system. The calendar offers richer drag-and-drop scheduling, which adds dependencies and complexity for this fixed 17-day plan. Study OS uses a native date selector, chronological agenda and a small month grid.

## Charts

[Chart.js](https://www.chartjs.org/docs/latest/) and its [vertical bar sample](https://www.chartjs.org/docs/latest/samples/bar/vertical.html) provide responsive canvas charts and tooltips. The bar controller source and MIT license were inspected. The local UMD bundle works without a framework and was selected for the interactive daily activity chart. A data table provides the same values for keyboard and screen-reader users.

## UI primitives and motion

[Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) and [Switch](https://www.radix-ui.com/primitives/docs/components/switch) demonstrate focus management and accessible state. The [dialog source](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) imports focus scopes, dismissable layers and other React primitives. The MIT license was checked. Native modal dialogs and checkbox switches cover this application’s needs with less infrastructure. CSS transitions are short and respect reduced motion.
