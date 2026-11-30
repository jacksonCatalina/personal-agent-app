// The page flip: drag the top-left corner and the page folds back along a crease, showing its back, to reveal the
// inside cover. The fold is the perpendicular bisector of the corner C and the dragged point P; the part on C's side
// is mirrored across it. Front and back are plain divs with clip-paths (cheap to move); the ink edge, hatching and
// shadow are simple SVG shapes with the hand-drawn wobble computed here (no live filters, so dragging stays smooth).
const $ = id => document.getElementById(id);

export function initFlip({ onChange } = {}) {
  let W = 0, H = 0;
  const C = [0, 0];                       // the corner being turned: top-left
  let P = [0, 0];                         // where that corner is now
  const OPEN_X = () => W * 1.6;           // P.x when fully open: the fold sits at 80% of the width
  const restP = () => [C[0], C[1]];
  const openP = () => [C[0] + OPEN_X(), C[1]];
  const front = $('front'), flap = $('flap'), cover = document.querySelector('.cover');

  const measure = () => { const R = front.getBoundingClientRect(); W = R.width; H = R.height; };
  const clip = (poly, keep) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ka = keep(a), kb = keep(b);
      if (ka) out.push(a); if (ka !== kb) { const fa = keep.f(a), fb = keep.f(b), t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
  const pts = p => p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const poly = p => 'polygon(' + p.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ')';
  // hand-drawn wobble: split each side into short steps and nudge them sideways with a smooth, screen-fixed noise
  const nz = (x, y, sd) => Math.sin(x * .11 + y * .07 + sd) * .6 + Math.sin(x * .031 - y * .045 + sd * 1.7) * .9 + Math.sin(x * .27 + y * .19 + sd * 2.3) * .25;
  const wob = (p, sd, amp) => { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.ceil(L / 9)), ux = -dy / L, uy = dx / L;
      for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + dx * t, y = a[1] + dy * t, o = j ? nz(x, y, sd) * amp : 0; out.push([x + ux * o, y + uy * o]); } } return out; };

  function render() {
    const vx = P[0] - C[0], vy = P[1] - C[1], len = Math.hypot(vx, vy);
    const open = Math.min(1, Math.max(0, Math.abs(vx) / OPEN_X()));
    cover.inert = open < .95;
    if (onChange) onChange(open);
    if (len < 1.5) {                                            // closed: just the flat page
      front.style.clipPath = 'none'; flap.style.display = 'none';
      ['dim', 'sh1', 'sh2', 'sh3', 'edge', 'edge2', 'flapClipP'].forEach(id => $(id).setAttribute('points', '')); $('hatch').setAttribute('d', ''); return;
    }
    const nx = vx / len, ny = vy / len, M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2], md = M[0] * nx + M[1] * ny;
    const f = X => X[0] * nx + X[1] * ny - md, rect = [[0, 0], [W, 0], [W, H], [0, H]];
    const keepFront = X => f(X) >= 0; keepFront.f = f;
    const keepFlap = X => f(X) < 0; keepFlap.f = X => -f(X);
    const fr = clip(rect, keepFront), fl = clip(rect, keepFlap);
    const a = 1 - 2 * nx * nx, b = -2 * nx * ny, d = 1 - 2 * ny * ny, e = 2 * md * nx, g = 2 * md * ny;
    const mir = fl.map(([x, y]) => [a * x + b * y + e, b * x + d * y + g]);
    front.style.clipPath = poly(fr);
    flap.style.display = 'block'; flap.style.transform = `matrix(${a},${b},${b},${d},${e},${g})`; flap.style.clipPath = poly(fl);
    $('dim').setAttribute('points', pts(fr)); $('dim').setAttribute('opacity', (open * .2).toFixed(3));
    [[2, 3], [4, 6], [7, 10]].forEach(([ox, oy], i) => $('sh' + (i + 1)).setAttribute('points', pts(mir.map(([x, y]) => [x + ox, y + oy]))));
    $('edge').setAttribute('points', pts(wob(mir, 0, 1.3))); $('edge2').setAttribute('points', pts(wob(mir.map(([x, y]) => [x + 1.4, y + 1.1]), 4, 1.6)));
    $('flapClipP').setAttribute('points', pts(mir));
    // pen hatching along the fold on the turned flap: short strokes from the crease outward, a bit uneven
    const tx = -ny, ty = nx, reach = Math.hypot(W, H); let h = '', s = 0;
    for (let k = -reach; k < reach; k += 3.5 + ((s % 7) * .6)) { s = (s * 9301 + 49297) % 233280; const r = s / 233280;
      const x0 = M[0] + tx * k, y0 = M[1] + ty * k, L = 5 + r * r * 22, lean = (r - .5) * 6 + 3;
      h += `M${x0.toFixed(1)} ${y0.toFixed(1)} l${(nx * L + tx * lean).toFixed(1)} ${(ny * L + ty * lean).toFixed(1)} `; }
    $('hatch').setAttribute('d', h);
  }

  // ---- gestures ----
  // where a finger can grab the page: the top-left corner, reaching a good way down the left edge
  // (keep in step with .grab in app.css, which stops the page from scrolling when you start a drag there)
  const GRAB = { cornerW: 100, cornerH: 130, edgeW: 64, edgeH: 260 };
  const inGrab = (x, y) => (x < GRAB.cornerW && y < GRAB.cornerH) || (x < GRAB.edgeW && y < GRAB.edgeH);
  let drag = null, anim = 0, frame = 0;
  const isOpen = () => Math.abs(P[0] - C[0]) > OPEN_X() * .9;
  function animateTo(target, done) {
    cancelAnimationFrame(anim); const from = P.slice(), t0 = performance.now(), dur = 170;
    const step = now => { const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
      P = [from[0] + (target[0] - from[0]) * ease, from[1] + (target[1] - from[1]) * ease]; render();
      if (k < 1) anim = requestAnimationFrame(step); else if (done) done(); };
    anim = requestAnimationFrame(step);
  }
  addEventListener('pointerdown', ev => {
    const x = ev.clientX, y = ev.clientY;
    if (isOpen()) { if (x > W * .8) { drag = { mode: 'close', x0: x, moved: false }; ev.preventDefault(); } return; }  // grab the strip of page to close
    if (!inGrab(x, y)) return;                                                                                        // only the top-left corner opens it
    cancelAnimationFrame(anim); drag = { mode: 'open', x0: x, y0: y, moved: false }; ev.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', ev => {
    if (!drag) return; const x = ev.clientX, y = ev.clientY;
    if (Math.hypot(x - drag.x0, y - (drag.y0 ?? y)) > 4) drag.moved = true;
    P = drag.mode === 'open' ? [Math.max(C[0], x + 8), y]                 // the corner follows your finger
                             : [Math.max(C[0], Math.min(OPEN_X(), 2 * x)), C[1]]; // the fold follows your finger
    ev.preventDefault();
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; render(); });   // draw at most once per screen refresh
  }, { passive: false });
  // a tap (no drag) in the corner on something you can tap on the page (a button) goes to that button, not the menu;
  // dragging from anywhere in the corner still turns the page
  const tapTarget = (x, y) => document.elementsFromPoint(x, y).map(e => e.closest('#page button')).find(Boolean);
  const end = () => { if (!drag) return; const dd = drag; drag = null; const open = (P[0] - C[0]) / OPEN_X();
    if (dd.mode === 'open' && !dd.moved) { const b = tapTarget(dd.x0, dd.y0); if (b) { P = restP(); render(); b.click(); return; } }
    if (dd.mode === 'open') animateTo(!dd.moved || open > .28 ? openP() : restP());
    else animateTo(!dd.moved || open < .8 ? restP() : openP()); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  const relayout = () => { if (drag) return; const wasOpen = W && isOpen(); measure(); P = wasOpen ? openP() : restP(); render(); };
  addEventListener('resize', relayout);
  relayout();

  return { close: done => animateTo(restP(), done), relayout };
}
