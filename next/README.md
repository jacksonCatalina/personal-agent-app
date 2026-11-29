# Field Notes (redesign)

The real build of the redesigned app. Sample data only until it's roughly built. Live at
https://jacksoncatalina.github.io/personal-agent-app/next/ (the old `lab/menu.html` forwards here).

## Files
- `index.html`: the page markup (inside cover, the page, the ink layers)
- `css/app.css`: all styles
- `js/main.js`: starts everything; `js/flip.js` page flip; `js/menu.js` the menu; `js/jh.js` Jackson's JH strokes
- `assets/`: pre-baked textures (`paper.jpg`, `back.jpg`, `cover.jpg`)
- `sw.js`: keeps the app on the phone so it opens instantly and offline (bump `VERSION` after changing files)

## Rules that keep it fast
- **Bake anything static.** Paper, back of the page and cover wear are images made by `../tools/bake-textures.ps1`
  (from `../tools/textures.html`). Never draw noise or filters on the phone at load.
- **No live SVG filters on or under anything that moves.** The page flip's hand-drawn wobble is computed in code.
- Redraw at most once per screen refresh while dragging.

## Working on it
- Test locally: `node ../tools/serve.js` then open http://localhost:8123/next/
- Rebake textures after changing `tools/textures.html`: `powershell -File ../tools/bake-textures.ps1`
