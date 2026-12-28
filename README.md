# Oblique Reel Festival Template
An original, graphic independent-cinema website template, with fictional films and a real local viewing planner.

[Live demo](https://brajesh31-dev.github.io/oblique-reel-festival-template/) · [Customization](docs/customization.md) · [Asset provenance](ASSETS.md)

![Fictional film concept still](assets/red-line.webp)

## Contents
- [Features](#features)
- [Run](#run)
- [Architecture](#architecture)
- [Deploy](#deploy)
- [Limitations](#limitations)

## Features
| Feature | Behavior |
|---|---|
| Programme | Nine screenings across three sample dates and two screens |
| Filters | Search, day, genre and screen combine |
| Film information | Six original fictional films, native modal and focus return |
| Personal plan | Add/remove and prevent overlapping time intervals |
| Persistence | Browser-local saved screening IDs, validated when restored |
| Calendar | Standard ICS export with UTC start/end and unique fictional UIDs |
| Editorial style | Original six locally optimized WebP photographs, responsive layout |

## Run
No runtime dependencies or build step. Serve using `python3 -m http.server 8000`. Tests: `node --test tests/*.test.mjs`.

## Architecture
```mermaid
flowchart LR
  A[Films and schedules] --> B[Combined filters]
  A --> C[Overlap-checked personal plan]
  C --> D[Local storage]
  C --> E[UTC iCalendar export]
  B --> F[Native film detail dialog]
```
`model.mjs` contains data, filtering, overlap validation and calendar generation. `app.mjs` handles DOM, native dialog and local persistence. Assets are original fictional photography concepts.

## Deploy
Use GitHub Pages with the included Actions workflow. No account, database, external ticket system or API key is required to run the demo.

## Limitations
The six film records and nine showtimes are fictional examples. The site cannot purchase tickets, hold seats or check availability. Calendar files are personal plans, not reservations. Replace all example event information and licensed imagery before use for an actual festival. No real movie footage, music or third-party audio supplied.

Original code by Brajesh Kumar, MIT.
