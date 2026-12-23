// Whose journal it is: JH or NH, on the leather cover, inside the book and on the home-screen icon. Picked in Settings, or
// by opening the app the first time with ?who=NH. Drawn in an SVG with viewBox "540 905 410 202".
import { JH_PATH } from './jh.js';
import { getSettings, setSetting } from './settings.js';
// the N is made of the same strokes as Jackson's own handwriting; the H is his
const N = [[[572, 975], [560, 968], [574, 950], [602, 936], [642, 926], [626, 966], [604, 1010], [584, 1050], [566, 1088]], [[642, 926], [650, 972], [658, 1022], [668, 1086], [690, 1044], [712, 998], [736, 950], [760, 926], [784, 922]]];
const smooth = p => { let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += ` C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0]} ${c[1]}`; } return d; };
export const NH_PATH = N.map(smooth).join(' ') + ' ' + JH_PATH.split(/(?=M)/).slice(2).join(' ');
export const WHO = [['JH', 'JH'], ['NH', 'NH']];
export const who = () => getSettings().initials === 'NH' ? 'NH' : 'JH';
export function applyInitials() { const asked = new URLSearchParams(location.search).get('who')?.toUpperCase(); if (!getSettings().initials && (asked === 'NH' || asked === 'JH')) setSetting('initials', asked);
  const nh = who() === 'NH', d = nh ? NH_PATH : JH_PATH; document.querySelectorAll('.jh').forEach(p => p.setAttribute('d', d));
  const icon = n => nh ? `assets/icon-nh-${n}.png` : `../nature/assets/icon-${n}.png`; document.querySelector('link[rel=apple-touch-icon]').href = icon(180); document.querySelector('link[rel=icon]').href = icon(192); document.querySelector('link[rel=manifest]').href = nh ? 'manifest-nh.webmanifest' : 'manifest.webmanifest'; }
