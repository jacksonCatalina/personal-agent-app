// Saves the app on the phone (sw.js) and brings updates in without anyone waiting: a new version downloads while the app is in
// use, and is swapped in when the app goes to the background, unless something is being written.
export function keepFresh() { if (!('serviceWorker' in navigator)) return; const had = !!navigator.serviceWorker.controller; let isNew = false, looked = Date.now();
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - looked > 60000) { looked = Date.now(); reg.update().catch(() => {}); } })).catch(() => {}));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) isNew = true; });
  document.addEventListener('visibilitychange', () => { const writing = document.querySelector('.big:not(.out)') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName); if (isNew && document.hidden && !writing) location.reload(); }); }
