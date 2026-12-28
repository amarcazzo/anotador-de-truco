# Anotador de Truco Implementation Plan

> **For agentic workers:** executed natively in one session, task by task.

**Goal:** an offline, installable Truco scorekeeper with draggable matches.
**Architecture:** a pure scoring module holds every rule; the DOM is re-rendered from its state; dragging only reports "picked from / dropped on".
**Tech Stack:** HTML, CSS, JS modules, `node --test`. No dependencies.
**Spec:** `docs/superpowers/specs/2026-12-28-anotador-truco-design.md`

## Global Constraints
- All visible and spoken UI text in rioplatense Spanish. Relative URLs only. No runtime dependencies. Original art.

## Review Focus
- A fast extra tap at the winning point must not press "Revancha".
- Corrupt or missing saved data starts a clean game.
- A second finger or a cancelled gesture during a drag must not score.
- Points never pass the target or go below 0, and a finished game takes no more points.
- Every file the app loads is in the offline list.

## Task 1: Scoring (`js/score.js`, `tests/score.test.js`)
Produces, all pure, with state `{target, names, points, history}`:
`createGame({target, names})`, `addPoint(s, side)`, `removePoint(s, side)`, `movePoint(s, from, to)`, `undo(s)`, `winner(s) -> 0|1|null`, `label(points, target)`, `rename(s, side, name)`, `restore(raw)`.
- [ ] Failing tests, implementation, passing tests. 15 is "15 malas"; 16 is "1 buena".

## Task 2: Board and dragging (`index.html`, `css/styles.css`, `js/board.js`, `js/drag.js`, `js/app.js`, `img/`)
- [ ] Render groups of five; tap adds; drag from pile adds; drag off removes; drag across moves.
- [ ] Menu, confirmation and win dialogs; save on each change; wake lock.

## Task 3: PWA (`manifest.webmanifest`, `sw.js`, `icons/`, `tests/offline.test.js`)
- [ ] Cache-first worker with a version; test that the offline list matches the files on disk.

## Task 4: Browser check
- [ ] Phone size, small phone, landscape; drags, tap, undo, win, reload, offline.
