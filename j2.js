/* ---------- starter content (replace it all from Edit mode) ---------- */
const DESC = 'Swap this for your project story. What was the brief? What did you make, and what changed because of it?\n\nKeep it short: the problem, your role, the idea, the result. Add more images on the left to walk through the process.';
function defaultState() {
  const P = (x, y, r, art, title, tags) => ({ id: uid(), type: 'project', x, y, r, s: 1, art, title, tags, role: 'Visual Design', client: 'Team / Client', year: '2026', desc: DESC, link: '', linkLabel: 'View full project', img: null, gallery: [] });
  const L = (x, y, text) => ({ id: uid(), type: 'label', x, y, r: 0, s: 1, text });
  const S = (x, y, kind, r = 0, s = 1, text = '') => ({ id: uid(), type: 'sticker', x, y, r, s, kind, text });
  const N = (x, y, r, color, title, body) => ({ id: uid(), type: 'note', x, y, r, s: 1, color, title, body });
  return {
    v: 1, savedAt: 0, siteId: 'dv-playground',
    meta: { owner: 'Dewanshu Verma', title: 'Dewanshu Verma \u2014 Visual Designer' },
    settings: { locked: false },
    theme: Object.assign({ preset: 'cobalt', font: 'Fredoka One' }, THEMES.cobalt.c),
    hero: {
      name: "DEWANSHU'S", tag: 'PLAYGROUND',
      tagline: 'Visual Designer at Flipkart with a soft spot for bold campaigns, brand systems and visual storytelling.',
      nav: [{ label: 'Work', to: 'work' }, { label: 'About / Contact', to: 'about' }, { label: 'Resume', to: 'resume' }]
    },
    frames: [
      { id: 'work', name: 'Work', x: 1040, y: -980, w: 2060, h: 1900 },
      { id: 'about', name: 'About / Contact', x: -2300, y: -560, w: 1350, h: 1040 },
      { id: 'resume', name: 'Resume', x: -640, y: 880, w: 1280, h: 1020 }
    ],
    items: [
      N(820, -330, 4, 'cream', 'How to play', 'Drag the canvas. Scroll to pan, pinch or Ctrl/\u2318 + scroll to zoom. Tap a project to open it. The stickers? Throw them around.'),
      S(-800, -330, 'spark', 12), S(-890, 160, 'smile', -10, .8), S(-650, 400, 'eyes', -6), S(-560, -450, 'bubble', -4, 1, 'psst\u2026 drag me!'),
      S(740, 200, 'cursor', 0, 1, 'Dewanshu'), S(540, 440, 'badge', 0, 1, 'OPEN TO COLLABS \u2726 SAY HELLO \u2726 '),

      L(1400, -885, 'Campaigns  |  Key Visuals  |  Social'),
      P(1300, -590, -3, 1, 'Campaign Key Visual', 'Campaign \u00b7 Art Direction'),
      P(1790, -570, 2, 5, 'Social Launch Kit', 'Social \u00b7 Motion \u00b7 Templates'),
      P(2280, -600, -1.5, 3, 'Sale Event Identity', 'Event Branding \u00b7 Key Art'),
      L(1790, -268, 'Brand Identity  |  Systems  |  Packaging'),
      P(1560, 30, 2.5, 2, 'Brand Refresh', 'Identity \u00b7 Type \u00b7 Colour'),
      P(2050, 50, -2, 4, 'Icon & Sticker Set', 'Illustration \u00b7 System'),
      P(2540, 20, 3, 6, 'Packaging Concept', 'Packaging \u00b7 3D Mockups'),
      L(1400, 352, 'Motion  |  Storyboards  |  Style Frames'),
      P(1300, 650, -2, 9, 'Brand Film Storyboard', 'Storyboarding \u00b7 Direction'),
      P(1790, 670, 3, 7, 'Style Frames', 'Look Dev \u00b7 Illustration'),
      P(2280, 640, -3, 11, 'Motion Reel', 'Motion Graphics \u00b7 Edit'),
      N(2830, 640, 4, 'pink', 'Want more?', 'The full archive lives on Behance. Link in About.'),
      S(2880, -640, 'flower', 8), S(2890, 330, 'arrow', 60, .9), S(1130, 60, 'burst', 0, .9, 'NEW'), S(2930, -180, 'squiggle', -12),

      L(-2040, -470, 'About  |  Contact'),
      {
        id: uid(), type: 'about', x: -1625, y: -140, r: 0, s: 1, img: null, kicker: 'Hello, hello', title: "Hi, I'm Dewanshu.",
        bio: "I'm a visual designer at Flipkart, where I shape campaigns, brand moments and the everyday visuals in between. I love bold colour, expressive type and ideas that make people stop scrolling.\n\nThis is my playground: finished work, experiments and things I made just for fun.",
        now: 'Currently: Visual Designer @ Flipkart',
        links: [{ label: 'Email me', href: '' }, { label: 'LinkedIn', href: '' }, { label: 'Behance', href: '' }, { label: 'Instagram', href: '' }]
      },
      { id: uid(), type: 'tools', x: -1950, y: 330, r: -2, s: 1, title: 'Toolbox', list: 'Figma, Photoshop, Illustrator, After Effects, Procreate' },
      S(-1220, 350, 'heart', 10), S(-1160, -440, 'bubble', 5, 1, 'say hi \ud83d\udc4b'),

      L(-400, 960, 'Resume  |  Experience'),
      {
        id: uid(), type: 'resume', x: 0, y: 1420, r: 0, s: 1, title: 'Resume', intro: 'The short version. Grab the full CV for the long one.', cv: '', cvLabel: 'Download CV',
        rows: [
          { when: '20XX \u2014 Now', role: 'Visual Designer', org: 'Flipkart', desc: "Campaigns, brand moments and everyday visuals for one of India's largest e-commerce platforms." },
          { when: '20XX \u2014 20XX', role: 'Your previous role', org: 'Company / Studio', desc: 'A line or two about what you did here.' },
          { when: '20XX', role: 'Degree / Course', org: 'College / Institute', desc: 'Education, awards, talks. Anything worth a line.' }
        ]
      },
      S(520, 980, 'spark', -14, .8), S(-520, 1790, 'smile', 12, .8)
    ],
    assets: {}
  };
}

/* ---------- storage (IndexedDB, falls back to localStorage) ---------- */
const store = {
  db: null,
  open() { return new Promise(res => { try { const r = indexedDB.open('playground-portfolio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { this.db = r.result; res(true); }; r.onerror = () => res(false); } catch (e) { res(false); } }); },
  get(k) { if (this.db) return new Promise(res => { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); try { return Promise.resolve(JSON.parse(localStorage.getItem(k))); } catch (e) { return Promise.resolve(null); } },
  set(k, v) { if (this.db) return new Promise(res => { try { const t = this.db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); } catch (e) { res(false); } }); try { localStorage.setItem(k, JSON.stringify(v)); return Promise.resolve(true); } catch (e) { return Promise.resolve(false); } }
};

/* ---------- globals ---------- */
let state, SEED = null, KEY = 'state', locked = false, editing = false, selId = null, openId = null;
const stage = $('#stage'), world = $('#world'), rxC = $('#rx'), ryC = $('#ry'), mini = $('#mini'), modal = $('#modal');
const cam = { x: 0, y: 0, z: 1 }, mouse = { x: -99, y: -99 };
let vw = innerWidth, vh = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), navOn, anim = null;
const ZMIN = .18, ZMAX = 2.2, RUL = 20, TILE = 1728;
const byId = id => state.items.find(i => i.id === id);
const nodeOf = id => world.querySelector('.item[data-id="' + id + '"]');
const w2s = (x, y) => ({ x: (x - cam.x) * cam.z + vw / 2, y: (y - cam.y) * cam.z + vh / 2 });
const s2w = (x, y) => ({ x: cam.x + (x - vw / 2) / cam.z, y: cam.y + (y - vh / 2) / cam.z });
const homeZoom = () => clamp(Math.min(1, vw * .64 / 1300, (vh - 90) / 760), .26, 1);

/* ---------- camera ---------- */
function bounds() {
  let x0 = -800, y0 = -500, x1 = 800, y1 = 500;
  for (const f of state.frames) { x0 = Math.min(x0, f.x); y0 = Math.min(y0, f.y); x1 = Math.max(x1, f.x + f.w); y1 = Math.max(y1, f.y + f.h); }
  for (const i of state.items) { x0 = Math.min(x0, i.x - 260); y0 = Math.min(y0, i.y - 260); x1 = Math.max(x1, i.x + 260); y1 = Math.max(y1, i.y + 260); }
  return { x0: x0 - 200, y0: y0 - 200, x1: x1 + 200, y1: y1 + 200 };
}
function clampCam() { const b = bounds(); cam.x = clamp(cam.x, b.x0, b.x1); cam.y = clamp(cam.y, b.y0, b.y1); cam.z = clamp(cam.z, ZMIN, ZMAX); }
function applyCam() {
  const tx = Math.round(vw / 2 - cam.x * cam.z), ty = Math.round(vh / 2 - cam.y * cam.z);
  world.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${cam.z})`;
  world.style.setProperty('--iz', (1 / cam.z).toFixed(4));
  const g = 100 * cam.z * (cam.z < .4 ? 2 : 1), t = TILE * cam.z;
  stage.style.backgroundSize = `${g}px ${g}px,${g}px ${g}px,${t}px ${t}px`;
  stage.style.backgroundPosition = `${tx}px ${ty}px,${tx}px ${ty}px,${tx}px ${ty}px`;
  $('#zPct').textContent = Math.round(cam.z * 100) + '%';
  $('#coords').textContent = `X ${Math.round(cam.x)}  Y ${Math.round(-cam.y)}`;
  let on = null; for (const f of state.frames) if (cam.x >= f.x && cam.x <= f.x + f.w && cam.y >= f.y && cam.y <= f.y + f.h) on = f.id;
  if (on !== navOn) { navOn = on; $$('#topnav [data-to]').forEach(b => b.classList.toggle('on', b.dataset.to === on)); }
  drawRulers(); drawMini();
}
function cancelAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
function flyTo(t, dur = 950) {
  cancelAnim();
  const s = { x: cam.x, y: cam.y, z: cam.z }, d = Math.hypot(t.x - s.x, t.y - s.y);
  t.z = clamp(t.z || s.z, ZMIN, ZMAX);
  if (d < 2 && Math.abs(t.z - s.z) < .005) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) dur = 1;
  const dip = clamp(d / 2600, 0, 1) * .45, t0 = performance.now();
  const step = now => {
    const k = clamp((now - t0) / dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    cam.x = s.x + (t.x - s.x) * e; cam.y = s.y + (t.y - s.y) * e;
    cam.z = Math.max(ZMIN, Math.exp(Math.log(s.z) + (Math.log(t.z) - Math.log(s.z)) * e - dip * Math.sin(Math.PI * k)));
    applyCam(); anim = k < 1 ? requestAnimationFrame(step) : null;
  };
  anim = requestAnimationFrame(step);
}
function glide(vx, vy) {
  cancelAnim(); let last = performance.now();
  const step = now => { const dt = Math.min(40, now - last); last = now; cam.x -= vx * dt / cam.z; cam.y -= vy * dt / cam.z; const f = Math.pow(.994, dt); vx *= f; vy *= f; clampCam(); applyCam(); anim = Math.hypot(vx, vy) > .02 ? requestAnimationFrame(step) : null; };
  anim = requestAnimationFrame(step);
}
function zoomAt(sx, sy, factor) { const z0 = cam.z, z1 = clamp(z0 * factor, ZMIN, ZMAX), wx = cam.x + (sx - vw / 2) / z0, wy = cam.y + (sy - vh / 2) / z0; cam.z = z1; cam.x = wx - (sx - vw / 2) / z1; cam.y = wy - (sy - vh / 2) / z1; clampCam(); applyCam(); }
function goHome() { flyTo({ x: 0, y: 20, z: homeZoom() }); history.replaceState(null, '', location.pathname + location.search); }
function goFrame(id) {
  const f = state.frames.find(f => f.id === id); if (!f) return;
  flyTo({ x: f.x + f.w / 2, y: f.y + f.h / 2 - 20 / cam.z, z: Math.max(.3, Math.min(1.1, (vw - 90) / f.w, (vh - 170) / f.h)) });
  history.replaceState(null, '', '#' + id);
}
