# Study OS V4 completion report

## Delivered

The local application includes the overview, daily plan, exam calendar, subject details, focus timer, progress and review, and settings and data screens.

The canonical timetable includes all 17 planner dates and nine exam events. Study blocks, breaks, meals and exams are counted separately. Personal sessions can be added, edited and deleted with overlap validation. Completion records use the study minutes the student confirms.

The timer recovers from a saved deadline after refresh. Notes, mistakes, reflections, preferences and schedule edits are stored locally. JSON backups support validated import, explicit replacement confirmation and export. Resetting progress preserves the timetable and notes.

The interface includes dark and light themes, keyboard controls, native dialogs, reduced-motion styling and responsive desktop and phone layouts.

## Run locally

Run `npm start` and open [http://127.0.0.1:5173](http://127.0.0.1:5173). Node.js 22 or newer is required. No package installation is needed to run the app.

Run `npm run build` followed by `npm run preview` to serve the built files.

## Verification

The following checks passed on the final build.

- `npm test` · 7 model tests passed, covering the timetable, timezone calculations, totals, conflicts, timer recovery and backup validation.
- `npm run lint` · JavaScript syntax checks passed for 11 files.
- `npm run build` · Local build completed in `dist/`.
- `STUDY_OS_BUILD=1 npm run test:browser` · Playwright checks passed against the built app using Edge. On PowerShell, set the environment variable with `$env:STUDY_OS_BUILD='1'` before running the command.

Browser checks covered navigation, session editing and overlap rejection, completion and undo, timer refresh and completion, calendar views, notes, reflections, mistakes, backup import, themes and mobile overflow. Desktop and phone screenshots were inspected. The mobile month view was refined after inspection.

The in-app browser could not reach the local server. The browser suite ran successfully outside the process sandbox with the installed Edge browser. Screenshots are in `.qa/`.

Initial sandbox connectivity checks returned DNS resolution errors for GitHub, GitHub API and the npm registry. The approved checks succeeded with HTTP 200 for GitHub and its API, and `npm view` returned the Lucide package version. Public source research and package retrieval then completed.

## Component choices

Lucide icons use ISC and applicable Feather MIT notices. Chart.js uses MIT and includes the MIT-licensed color utility. The timer’s deadline recovery calculation adapts an MIT-licensed Pomodoro implementation.

See `DESIGN_RESEARCH.md` for reused components and source links, `RESEARCH_NOTES.md` for the wider comparison, and `THIRD_PARTY_NOTICES.md` for license locations.

## Decisions and limits

- The app uses native JavaScript modules and web controls. The dashboard, calendar and dialogs are tailored to the supplied plan.
- Before 31 December, the overview previews the first study day. The clock and exam countdown remain live in Africa/Tunis.
- Algorithmique & programmation remains visible as an exam and carries the requested attendance reminder. It has no revision sessions.
- Tech de communication remains unconfirmed with an editable mapping note and no separate exam date.
- Data stays in the current browser’s local storage. Use a JSON backup to transfer it to another browser or device.
- No deployment or publication was performed.
