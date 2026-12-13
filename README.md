# PyQuest: learn Python by playing

Mission-based Python game. Static site, no build step. Python runs in the browser (Pyodide); Firebase stores accounts, progress and the leaderboard.

- Run locally: `python -m http.server 8000`, open http://localhost:8000
- Deploy free, connect Firebase, manage data: read **DEPLOY.md**
- Content: `js/paths/python.js` and `python-more.js` (worlds, missions, bonus rounds, surprises). Each mission has a hidden Python test.
- Add a subject: new file in `js/paths/`, register it in `js/paths/index.js`. Data model: `users/{uid}/progress/{pathId}` (per path), `users/{uid}/progress/_profile` (avatar, streak, coins), `leaderboard/{uid}`.
