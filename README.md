# Study OS

A local exam-revision workspace built from the V4 brief. The application includes an overview, daily time blocks, exam calendar, subject pages, focus timer, progress and review tools, and settings with JSON backups.

## Run

Use Node.js 22 or newer.

```sh
npm start
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The app runs without installing packages. Set the `PORT` environment variable to use another local port.

## Development checks

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

The preview command serves the built files in `dist/`. The lint command checks JavaScript syntax.

For browser checks, run `npm run test:browser`. The test uses installed Microsoft Edge when available, or Playwright Chromium. If neither is present, install Chromium with `npx playwright install chromium`. Browser checks save screenshots in `.qa/` and use an isolated test workspace.

## Data and behavior

The timetable is defined in `data.js`. Date and time calculations use Africa/Tunis. The initial overview previews the first study day before the planner begins. After the period ends, it shows the recovery-day state and completed exam timetable.

Changes are stored in the browser’s local storage on this device. Download a JSON backup from Settings & data before changing browsers or clearing browser data. Import validates the backup and asks for confirmation before replacing the workspace. If stored data cannot be read, the app retains it and offers a download and recovery option.

Completion requires confirmation of actual study minutes. Starting or finishing a timer does not automatically mark a session complete. Reset progress clears completion records and the timer while preserving schedule edits, notes and reflections.

Algorithmique & programmation remains an exam-only event with an attendance reminder. Tech de communication has an editable mapping note and no separate exam or revision sessions.

## Project layout

- `data.js` contains canonical subjects, exams and revision sessions.
- `model.js` handles dates, time blocks, totals, validation and timer recovery.
- `views.js` renders the application screens.
- `app.js` manages navigation, interactions, local persistence and charts.
- `styles.css` contains the responsive theme and interaction styles.
- `vendor/` contains locally bundled components and license notices.
- `tests/` and `scripts/` contain checks, build tooling and browser tests.

See `DESIGN_RESEARCH.md`, `RESEARCH_NOTES.md` and `THIRD_PARTY_NOTICES.md` for component choices and attribution.
