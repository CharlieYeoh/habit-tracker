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
