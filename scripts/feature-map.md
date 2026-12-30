# Habit Tracker — Feature Map

| Feature | Selector / Trigger | Expected Observable Result |
| --- | --- | --- |
| Add habit | `.text-input` + `button[type="submit"]` | New `.habit-card` appears with the habit name |
| Tick day | `.day-pill-today` | Gains `.day-pill-done`, streak updates to `1d streak` |
| Yearly heatmap | `button:has-text("Year")` | `.heatmap` renders 365 `.heatmap-cell` elements |
| Export JSON | `button:has-text("Export JSON")` | Opens native save dialog |
| Import JSON | `button:has-text("Import JSON")` | Opens native open dialog; invalid JSON shows `.status-banner` |
| Delete habit | `.btn-danger` | `.habit-card` is removed |