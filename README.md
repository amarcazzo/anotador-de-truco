# Anotador de Truco

**App:** https://amarcazzo.github.io/anotador-de-truco/

Offline, installable scorekeeper for Truco. Plain HTML, CSS and JavaScript; no dependencies or build step.

- `npm start` serves it at http://localhost:4173
- `npm test` runs the tests

**Publishing:** GitHub Pages serves the `main` branch, so every push goes live within a few minutes.

**Releasing a change:** raise `VERSION` in `sw.js`, or installed phones keep the old files. New files must also be added to `FILES` there (a test checks this).

**Installing:** on iPhone, open the link in Safari, then Share → Add to Home Screen. On Android, open it in Chrome, then menu → Install app.
