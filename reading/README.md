# Field Notes, reading version

A journal of its own, filled in by hand on the phone. Built from the open-air version (`../wild/`): big layered scenes across the top of every page, here of reading, houseplants and dogs.

- **Data (`js/data.js`):** everything written here is saved in the `nh/` folder of the private notes repo, and `save` refuses anything outside it. Finances is shared: read from the main journal's file, never written.
- **Writing things in:** `js/add.js` (what can be added and what it asks), `js/form.js` (the note card), `js/store.js` (lists: add, change, remove). To add a new kind of item, add it to `FILE` and `NAME` in `store.js` and to `KINDS` in `add.js`.
- `js/theo.js`: goals (each one a plant that grows), meeting assignments, LDC and SMPW.
- `js/fitness.js`: the week's workouts, and the diet: daily goal, meals and recipes.
- `js/vista.js`: which scene goes with which page. `assets/<scene>-0.webp` is the farthest layer, higher numbers are nearer. The Calendar's garden changes with the season behind one window (`garden-room.webp`). Settings is the cabin by the lake; tap the house to go in.
- `css/reading.css` is loaded last and holds what only this version has.
- Small art, fonts, paper and leather come from `../nature/`, the lake from `../wild/`.
- After changing a picture or font, raise `VERSION` in `sw.js`.
