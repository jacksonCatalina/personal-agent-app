# Field Notes, open-air version

The nature version (`../nature/`) with its scenes taken out of their frames: they run edge to edge across the top of every page, in layers that stand up when the page opens and slide apart as it scrolls.

- `js/vista.js` + `css/vista.css`: the layered scenes, the torn page edge, the plants in front, and what grows at the foot of the page.
- `assets/<scene>-0.webp` is the sky, higher numbers are nearer. `front-*.webp` are the plants, snow, books and beach grass in front.
- `js/live.js`: what lives in the scenes (animals, shadows, water, wind). At most 20 drawings a second; only the layers' sliding follows the scroll itself.
- `js/initials.js`: whose journal it is (JH or NH): leather cover, inside cover, home-screen icon. Set in Settings, or open the app the first time with `?who=NH`.
- Small art, fonts, paper and leather are shared with `../nature/`, so changing them there changes them here too.
- After changing a picture or font, raise `VERSION` in `sw.js`.
