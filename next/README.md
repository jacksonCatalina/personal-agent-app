# Field Notes (redesign)

The real build of the redesigned app. Sample data only until it's roughly built. Live at
https://jacksoncatalina.github.io/personal-agent-app/next/ (the old `lab/menu.html` forwards here).

## Files
- `index.html`: the page markup (inside cover, the page, the ink layers)
- `css/app.css`: all styles
- `js/main.js`: starts everything; `js/flip.js` page flip; `js/menu.js` the menu; `js/jh.js` Jackson's JH strokes
- `assets/`: pre-baked textures (`paper.jpg`, `back.jpg`, `cover.jpg`)
- `sw.js`: keeps the app on the phone so it opens instantly and offline (bump `VERSION` after changing files)

## The frame (Jackson: "the most important framework of the app")
Every page uses the same frame: the manila journal page as the background (scrolls), and the inside-cover menu
underneath it, opened by turning the page from the top-left corner. Pages never build their own background or menu.
A new page = an entry in `js/pages.js` with a `title` (the handwritten heading) and a `render(el)` that fills `#page`.
The menu list lives in `js/menu.js` (`SECTIONS`); keep its keys in step with `PAGES`.

## The scene on Home (`js/scene.js`)
The to-dos are fish in the pond; checking one off makes the fisherman catch that fish, drop it on his pile, and a
plant grows on the shore. Built and tuned in the design repo (`design/notebook/scene/`); its pictures are in
`assets/scene/` (cropped WebP: fisherman frames per guy with a `manifest.json` of where they sit, fish, plant growth
stages, piles, splashes, `spots.json` = where plants grow). The background is the same `assets/scenes/` picture.
- No to-do system yet: the pond holds 6 sample fish a day. The hooks for later: `window.fieldScene.addTodo(size)`
  (size `small` | `medium` | `big`) and `window.fieldScene.checkOff()`.
- The day (fish left, how many caught, which plants grew) is saved on the phone (`fn.scene`) and starts fresh each day.
- Settings: season, a fisherman for each season, time of day (follow the clock or pick one), test buttons on Home.
- One ~6-a-second beat for everything, running only while Home is on screen. Sunset/night colours are baked into
  each picture once when it loads (never a live filter); the Vexilar guy and trapper have their own night drawings.

## Fonts
Shipped with the app in `fonts/` (Google Fonts, open license, Latin set): La Belle Aurore (headings),
Shadows Into Light Two (lists), Jost (printed labels, variable 600-700). Declared in `css/fonts.css`, preloaded in
`index.html`. No outside requests at all.

## How the page works
- Everything written on a page goes inside `#page` (in `.content`), which scrolls; the grid scrolls with it and it
  all folds with the page.
- The corner grab area is the top-left corner (100 x 130) plus a strip down the left edge (64 x 260). It's set in
  `js/flip.js` (`GRAB`) and mirrored by `.grab` in `css/app.css`, which stops a drag there from scrolling the page.
- Full height on iPhone (confirmed working 2026-11-29): as a home-screen app the window comes up one status bar
  short, so `.standalone` layers add `env(safe-area-inset-top)` back (class set in `index.html` and `main.js`).
- `sw.js` always re-checks the app's code with the server, so updates show on the next open.

## The look (Jackson: "always")
- **Every animation is low frame rate:** ~6 drawings a second on one shared beat (167 ms). No smooth glides or
  easing, in the scene or the interface (notes, menus, page changes): step it (`steps()` or swapping drawings).
- **Everything is hand-drawn journal style:** ink lines, paper, the journal fonts. No plain web-style buttons or boxes.

## Rules that keep it fast
- **Bake anything static.** Paper, back of the page and cover wear are images made by `../tools/bake-textures.ps1`
  (from `../tools/textures.html`). Never draw noise or filters on the phone at load.
- **No live SVG filters on or under anything that moves.** The page flip's hand-drawn wobble is computed in code.
- Redraw at most once per screen refresh while dragging.

## Working on it
- Test locally: `node ../tools/serve.js` then open http://localhost:8123/next/
- Rebake textures after changing `tools/textures.html`: `powershell -File ../tools/bake-textures.ps1`
