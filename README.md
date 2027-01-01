# habit-tracker

Desktop habit tracker: add habits, tick days off, watch streaks and a yearly heatmap, and export/import your data as JSON. Built with Electron, React, and TypeScript; all data lives in a single validated `habit-store.json` under your app data folder.

## Features

| Feature                   | What it does                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| Add habit                 | Name (max 80 chars), one of 7 colors, daily or weekly frequency (`N×/week`)                     |
| Tick a day                | Mark any scheduled day complete/incomplete; current and longest streaks recompute automatically |
| Streaks & completion rate | Current streak, longest streak, and this month's completion rate (0–100) per habit              |
| Yearly heatmap            | 365 cells marking scheduled vs. completed days                                                  |
| Export JSON               | Native save dialog; writes a validated `habits-backup.json`                                     |
| Import JSON               | Native open dialog; rejects invalid files before overwriting your store                         |
| Delete habit              | Removes a habit and its history                                                                 |

## What the app looks like

When the window opens (900×670, menu bar auto-hidden):

- **Header** — `Habit Tracker` title, `Today: YYYY-MM-DD` subtitle, and **Export JSON** / **Import JSON** buttons.
- **Add habit form** — text input (max 80 chars), 7 color dots (coral, amber, mint, sky, indigo, violet, rose), a **Daily** / **Weekly** frequency select (weekly adds a `1×/week … 7×/week` picker), and an **Add Habit** submit button.
- **Empty state** — "Loading habits…" while the store loads, then "No habits yet. Add your first one above!" when empty.
- **Habit cards** — one per habit, each with a colored left border, the habit name, a meta row (`🔥 N d streak`, `🏆 N d best`, `📊 N% this month`), a **Year** / **Hide Year** toggle, and a `✕` delete button.
- **Week row** — 7 day pills (S M T W T F S) with the day number; today is highlighted, completed days are filled with the habit color plus `✓`, and clicking a pill toggles it.
- **Yearly heatmap** — expands from the Year toggle; 365 cells where completed = habit color, scheduled = light gray, unscheduled = lighter gray.
- **Status banner** — confirms exports/imports or shows rejection reasons.

## Tech stack

Electron 44 · electron-vite 6 · React 19 · TypeScript · Zod (schema validation at the trust boundary) · Vitest + fast-check (unit + property tests) · Stryker (mutation testing) · Playwright · dependency-cruiser · knip · Prettier · ESLint

## Get started

```bash
# Install
$ npm install

# Run in development (hot reload)
$ npm run dev

# Preview the production build locally
$ npm run start
```

### Scripts

| Script                | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `npm run dev`         | Start Electron in dev mode                                    |
| `npm run test`        | Run the vitest suite                                          |
| `npm run check`       | Typecheck + dependency-cruiser + tests (the full green check) |
| `npm run typecheck`   | TypeScript `tsc --noEmit` for node and web targets            |
| `npm run lint`        | ESLint                                                        |
| `npm run format`      | Prettier --write                                              |
| `npm run build`       | Typecheck + electron-vite production build                    |
| `npm run build:win`   | Package for Windows                                           |
| `npm run build:mac`   | Package for macOS                                             |
| `npm run build:linux` | Package for Linux                                             |
| `npm run verify`      | Build then run `scripts/verify-app.mjs`                       |
| `npm run test:mutate` | Stryker mutation testing                                      |

## Project structure

```
src/
├── core/          # Pure domain logic: dates, schema (Zod), stats, types (branded types)
├── main/          # Electron main process: window, IPC handlers, storage (atomic JSON)
├── preload/       # contextBridge exposing `window.habitApi` to the renderer
└── renderer/      # React UI: App, HabitCard, Heatmap, colors
tests/             # Unit + property tests (vitest, fast-check)
```

Data is stored at `<userData>/habit-store.json` and validated on every read/write with Zod, so a corrupt file falls back to an empty store instead of crashing.

## Issues

Bugs, features, and specs are tracked as GitHub issues in [`CharlieYeoh/habit-tracker`](https://github.com/CharlieYeoh/habit-tracker) — use the `gh` CLI (see `docs/agents/issue-tracker.md`).
