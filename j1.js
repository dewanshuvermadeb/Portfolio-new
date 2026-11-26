'use strict';
/* Playground portfolio. Everything on the page is driven by one `state` object.
   Use the Edit button in the browser to change it; Export bakes it into a new file. */
const TEMPLATE = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) { if (kid == null || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(kid)); }
  return el;
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = s => { s = String(s).replace('#', ''); if (s.length === 3) s = [...s].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const lum = s => { const [r, g, b] = hex(s); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

const ICON = {
  move: '<path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  dup: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  del: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
  front: '<path d="M12 19V6M6 12l6-6 6 6M5 3h14"/>',
  open: '<path d="M7 17 17 7M8 7h9v9"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pen: '<path d="M4 20h4L20 8l-4-4L4 16v4zM14 6l4 4"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  color: '<path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.3 1.2-2.3-.9-1.2 0-2.7 1.5-2.7H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="11.5" r="1"/>',
  down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- themes ---------- */
const THEMES = {
  cobalt: { name: 'Cobalt', c: { bgD: '#0a1a52', bgL: '#2a57d8', sticker: '#2f6bff', rim: '#a9c4ff', ink: '#081040', cream: '#fff6d6', pop: '#ffe500', fg: '#f3f6ff' } },
  forest: { name: 'Forest', c: { bgD: '#0b3324', bgL: '#1f8060', sticker: '#2c9270', rim: '#8fd8b8', ink: '#0c2f21', cream: '#eef4cf', pop: '#b9f20a', fg: '#f1f7e6' } },
  sunset: { name: 'Sunset', c: { bgD: '#4a0f2c', bgL: '#d9482f', sticker: '#ff6a3d', rim: '#ffc9ad', ink: '#2e0919', cream: '#fff0d9', pop: '#ffd23f', fg: '#fff3ea' } },
  grape: { name: 'Grape', c: { bgD: '#22104f', bgL: '#6a3fd6', sticker: '#8656ff', rim: '#cdb8ff', ink: '#160a36', cream: '#fbf2ff', pop: '#5cf2c0', fg: '#f6f0ff' } },
  mono: { name: 'Mono', c: { bgD: '#101010', bgL: '#444444', sticker: '#2a2a2a', rim: '#9a9a9a', ink: '#080808', cream: '#f5f1e6', pop: '#ff5a36', fg: '#f2f2f2' } }
};
const FONTS = ['Fredoka One', 'Poppins Fat', 'Bagel Fat One', 'Titan One', 'Bowlby One', 'Chango', 'Lilita One'];
const BUILT_IN = ['Fredoka One', 'Poppins Fat'];
const NOTE_COLORS = ['pop', 'cream', 'ink', 'coral', 'pink', 'mint'];

/* ---------- sticker + placeholder artwork (all drawn in code) ---------- */
function starPath(cx, cy, R, r, n) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'z'; }
const INK = 'stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"';
const STK = {
  spark: () => `<svg viewBox="0 0 120 120" width="120" height="120"><path d="M60 5c6 33 22 49 55 55-33 6-49 22-55 55-6-33-22-49-55-55 33-6 49-22 55-55z" fill="var(--pop)" ${INK}/></svg>`,
  smile: () => `<svg viewBox="0 0 140 140" width="140" height="140"><circle cx="70" cy="70" r="62" fill="var(--pop)" ${INK}/><circle cx="50" cy="56" r="8" fill="var(--ink)"/><circle cx="90" cy="56" r="8" fill="var(--ink)"/><path d="M40 82c14 22 46 22 60 0" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/></svg>`,
  flower: () => { let p = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p += `<circle cx="${(75 + 42 * Math.cos(a)).toFixed(1)}" cy="${(75 + 42 * Math.sin(a)).toFixed(1)}" r="24"/>`; } return `<svg viewBox="0 0 150 150" width="150" height="150"><g fill="#ff8fc7" stroke="var(--ink)" stroke-width="10">${p}</g><g fill="#ff8fc7">${p}<circle cx="75" cy="75" r="36"/></g><circle cx="75" cy="75" r="20" fill="var(--pop)" ${INK}/></svg>`; },
  heart: () => `<svg viewBox="0 0 140 132" width="130" height="122"><path d="M70 124C20 88 8 62 8 42 8 22 24 8 42 8c12 0 22 6 28 16 6-10 16-16 28-16 18 0 34 14 34 34 0 20-12 46-62 82z" fill="#ff5a36" ${INK}/></svg>`,
  arrow: () => `<svg viewBox="0 0 150 120" width="150" height="120" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="var(--ink)" stroke-width="17"><path d="M14 22c44-10 100 8 110 70"/><path d="M98 74l27 22 14-32"/></g><g stroke="var(--pop)" stroke-width="8"><path d="M14 22c44-10 100 8 110 70"/><path d="M98 74l27 22 14-32"/></g></svg>`,
  squiggle: () => `<svg viewBox="0 0 210 80" width="210" height="80" fill="none" stroke-linecap="round"><path d="M12 40c20-40 40 40 62 0s42 40 62 0 42 40 62 0" stroke="var(--ink)" stroke-width="18"/><path d="M12 40c20-40 40 40 62 0s42 40 62 0 42 40 62 0" stroke="#3ddc97" stroke-width="9"/></svg>`,
  burst: () => `<svg viewBox="0 0 160 160" width="160" height="160"><path d="${starPath(80, 80, 74, 56, 14)}" fill="#ff5a36" ${INK}/></svg>`,
  cursor: () => `<svg viewBox="0 0 32 32" width="36" height="36"><path d="M5 3l22 10-9 3-4 10z" fill="var(--pop)" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round"/></svg>`
};
const badgeSVG = it => `<svg viewBox="0 0 200 200" width="190" height="190"><circle cx="100" cy="100" r="96" fill="var(--ink)" stroke="var(--pop)" stroke-width="3"/><defs><path id="bp${it.id}" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0"/></defs><g class="spin"><text style="font:700 19px var(--ui)" fill="var(--cream)"><textPath href="#bp${it.id}" textLength="446" lengthAdjust="spacing">${esc(it.text || '')}</textPath></text></g><path d="${starPath(100, 100, 40, 14, 4)}" fill="var(--pop)"/></svg>`;
const avatarSVG = () => `<svg class="art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><rect width="400" height="500" fill="var(--sticker)"/><circle cx="200" cy="200" r="84" fill="var(--cream)"/><path d="M40 500c0-110 70-180 160-180s160 70 160 180z" fill="var(--cream)"/><path d="${starPath(330, 80, 34, 12, 4)}" fill="var(--pop)"/></svg>`;
function art(seed) {
  seed = seed || 1;
  const r = mulberry(seed * 7919 + 17);
  const pool = ['var(--pop)', 'var(--cream)', 'var(--sticker)', 'var(--ink)', ['#ff5a36', '#ff8fc7', '#3ddc97', '#8b5cf6'][Math.floor(r() * 4)]];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const [a, b, c, d, e] = pool; let s = `<rect width="400" height="300" fill="${a}"/>`;
  switch ((seed - 1) % 6) {
    case 0: s += `<circle cx="145" cy="138" r="96" fill="${b}"/>` + [0, 1, 2, 3].map(i => `<rect y="${206 + i * 24}" width="400" height="12" fill="${c}"/>`).join('') + `<path d="${starPath(308, 82, 48, 17, 4)}" fill="${d}"/>`; break;
    case 1: s += `<rect x="200" width="200" height="150" fill="${b}"/><rect y="150" width="200" height="150" fill="${c}"/><rect x="200" y="150" width="200" height="150" fill="${d}"/><path d="M0 0H150A150 150 0 0 1 0 150z" fill="${b}"/><path d="M400 0V150A150 150 0 0 1 250 0z" fill="${c}"/><path d="M0 300V150A150 150 0 0 1 150 300z" fill="${d}"/><circle cx="300" cy="225" r="52" fill="${a}"/>`; break;
    case 2: s += `<text x="20" y="236" style="font:400 250px var(--display)" fill="${b}">Aa</text><circle cx="262" cy="54" r="24" fill="${c}"/><circle cx="314" cy="54" r="24" fill="${d}"/><circle cx="366" cy="54" r="24" fill="${e}"/><rect x="238" y="258" width="140" height="12" rx="6" fill="${b}"/>`; break;
    case 3: { for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) s += `<circle cx="${20 + x * 40}" cy="${12 + y * 40}" r="5" fill="${c}"/>`; s += `<rect x="64" y="94" width="272" height="112" rx="56" fill="${b}" transform="rotate(-14 200 150)"/><circle cx="284" cy="128" r="40" fill="${d}"/>`; break; }
    case 4: s += [[240, b], [185, c], [130, d], [75, e]].map(([q, f]) => `<circle cx="200" cy="300" r="${q}" fill="${f}"/>`).join('') + `<circle cx="346" cy="50" r="26" fill="${b}"/>`; break;
    default: { for (let y = 0; y < 6; y++) for (let x = 4; x < 8; x++) if ((x + y) % 2) s += `<rect x="${x * 50}" y="${y * 50}" width="50" height="50" fill="${c}"/>`; const f = b === 'var(--ink)' ? 'var(--cream)' : 'var(--ink)'; s += `<circle cx="128" cy="150" r="86" fill="${b}"/><circle cx="100" cy="130" r="10" fill="${f}"/><circle cx="156" cy="130" r="10" fill="${f}"/><path d="M88 168c18 28 62 28 80 0" fill="none" stroke="${f}" stroke-width="8" stroke-linecap="round"/>`; }
  }
  return `<svg class="art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
}
