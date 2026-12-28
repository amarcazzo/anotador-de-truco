# Anotador de Truco: design

**Intent:** a Truco scorekeeper that installs from a link, avoiding the app stores. One phone on the table replaces paper or real matches (assumed, not stated by the user).

**Goals (requested):** two sides (Nosotros / Ellos); everything in Spanish; matches as counters; drag and drop matches onto each side; look inspired by the reference image.

**Non-goals:** syncing between phones, accounts, match history.
**Anti-goals:** losing the score; accidental points that can't be undone; copying the reference app's artwork.

## Approaches
- **Drag plus tap (picked by the user):** quick for multi-point hands; a stray tap can score, so there is an undo.
- Drag only: closest to real matches, slow for a falta envido.

## Behavior
- Drag a match from the pile to a side, or tap the side: +1.
- Drag a match off a side: -1 (dropped on the other side, it moves the point). "Deshacer" reverts the last change.
- Groups of five: a square plus a diagonal. A line separates malas (first 15) from buenas.
- Game to 30 (default) or 15 (no malas/buenas). Score never leaves 0..target.
- Reaching the target shows "¡Ganamos!" / "¡Ganaron ellos!" ("¡Ganó <equipo>!" for custom names) with "Revancha", and undo for mistakes.
- Menu: new game (asks first), game length, team names.
- Changing the length restarts the game, so it also asks when there are points.
- Score, names and length survive closing the app. Works offline. Screen stays on where supported.

## How (builder's calls)
Plain HTML/CSS/JS modules, no framework or build step. Pointer Events for dragging (HTML drag and drop is unreliable on touch). Original SVG/CSS art. Scoring logic is a pure module tested with `node --test`. Relative URLs so it can be hosted in a subfolder. Hosting on GitHub Pages or Netlify is set up later.
