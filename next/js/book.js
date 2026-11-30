// The front cover: when the app opens, it starts on the closed journal (chocolate-brown leather like the app icon,
// cream saddle stitching around the top, right and bottom, like Jackson's real one) and the cover swings open on its spine onto Home.
// The cover shows from the very first moment and stays shut until Home is ready (the picture and fisherman loaded),
// so nothing pops in late. It swings in 6 drawings at 8 a second (like the Calendar's page turns), only moving and
// shading a finished layer, so the phone never redraws the leather while it turns.
const TURN = 125, ANGLES = [16, 34, 52, 68, 81, 90];

// the stitching: a wobbly line set in from the edges, rounded at the right-hand corners, open at the spine
function stitches(W, H) {
  const m = Math.round(Math.min(W, H) * .05), r = 26, x0 = 6, x1 = W - m, y0 = m, y1 = H - m;
  let s = 5; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const line = (ax, ay, bx, by) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 40)); let d = '';
    for (let i = 1; i <= n; i++) { const t = i / n, j = i < n ? (rnd() - .5) * 1.4 : 0; d += ` L${(ax + (bx - ax) * t + (ay === by ? 0 : j)).toFixed(1)} ${(ay + (by - ay) * t + (ay === by ? j : 0)).toFixed(1)}`; } return d; };
  const d = `M${x0} ${y0}` + line(x0, y0, x1 - r, y0) + ` Q${x1} ${y0} ${x1} ${y0 + r}` + line(x1, y0 + r, x1, y1 - r) + ` Q${x1} ${y1} ${x1 - r} ${y1}` + line(x1 - r, y1, x0, y1);
  return `<svg class="stitch" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <path d="${d}" fill="none" stroke="rgba(14,6,3,.5)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="translate(.5 1.2)"/>
    <path d="${d}" fill="none" stroke="#e2d0a8" stroke-width="2.6" stroke-dasharray="7 4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function initBook() {
  const book = document.getElementById('book'); if (!book) return { open: () => Promise.resolve() };
  const draw = () => { book.querySelector('.stitch')?.remove(); book.insertAdjacentHTML('beforeend', stitches(innerWidth, book.offsetHeight || innerHeight)); };
  draw(); addEventListener('resize', draw);
  let opened = false;
  return {
    // swing the cover open (once), then take it away
    open: () => new Promise(done => { if (opened) return done(); opened = true; removeEventListener('resize', draw);
      let i = 0; const shade = book.querySelector('.book-shade');
      const step = () => { if (i >= ANGLES.length) { book.remove(); return done(); }
        const a = ANGLES[i++]; book.style.transform = `perspective(1100px) rotateY(${-a}deg)`; shade.style.opacity = (a / 90 * .75).toFixed(2);
        setTimeout(step, TURN); };
      step(); }),
  };
}
