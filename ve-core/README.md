# The two Violet versions

Two extra versions of the phone app (asked for 2026-12-22), in the style of a certain letter-writing anime. The main app
is still `../next/`; these never change it. All art is original.

- `../violet/` **Lakeside Letters**: the same lake, fishermen, fish and cabin, repainted, inside a book (inside cover, contents, page turns).
- `../letters/` **The Letter Book**: a pop-up storybook. Letters (home), Library (to-dos), Almanac (calendar), The Road (theocratic), Harbour (money), Garden (habits), Keepsakes.

Both read and write the same files in the private repo as the main app, with the same rules.

## What's in here (shared by both)
- `data.js` GitHub reading and saving. One queue; a failed save is put back and says so.
- `model.js` every rule (what shows when, how lines are written, budget maths). No drawing.
- `sheets.js` the cards (edit a to-do, inbox note, new note, habit, references, hook-up form).
- `beat.js` the 20-drawings-a-second cap. All motion goes through it.
- `art.js` + `art/` the painted sprites; `paint.js` small canvas helpers; `orn.js` seals, flourishes, icons; `awards.js` lifetime numbers (copy of the main app's).
- `fonts/` Google Fonts, open licence, shipped with the app.

## Jackson's rules for these two
Never more than 20 frames a second. Book themed. No lace. Nothing magical (no sparkles, spell books, star symbols, fairy-tale castles): nature, in the style of the anime. Very detailed. Real numbers always showing.
In the cabin: a small black-and-tan dog asleep in the left chair, a tricolour beagle in the right one.

## Changing things
Code updates by itself on the next open. After changing a picture or font, bump `VERSION` in that version's `sw.js`.
