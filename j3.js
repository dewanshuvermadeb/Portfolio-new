/* ---------- pixel camouflage background, rulers, minimap ---------- */
function buildCamo() {
  const N = 108, F = 4, S = N * F, L = 5, A = hex(state.theme.bgD), B = hex(state.theme.bgL);
  const tones = Array.from({ length: L }, (_, i) => [0, 1, 2].map(k => Math.round(A[k] + (B[k] - A[k]) * i / (L - 1))));
  const rnd = mulberry(20240611), sm = t => t * t * (3 - 2 * t);
  const lat = P => { const g = Array.from({ length: P * P }, rnd); return (x, y) => { const fx = x / N * P, fy = y / N * P, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0), q = (i, j) => g[(j % P) * P + (i % P)]; return (q(x0, y0) * (1 - tx) + q(x0 + 1, y0) * tx) * (1 - ty) + (q(x0, y0 + 1) * (1 - tx) + q(x0 + 1, y0 + 1) * tx) * ty; }; };
  const n1 = lat(4), n2 = lat(9), n3 = lat(18), V = new Float32Array(N * N); let mn = 1, mx = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = .58 * n1(x, y) + .3 * n2(x, y) + .12 * n3(x, y); V[y * N + x] = v; mn = Math.min(mn, v); mx = Math.max(mx, v); }
  const c = document.createElement('canvas'); c.width = c.height = S; const ctx = c.getContext('2d'), img = ctx.createImageData(S, S), D = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = (V[(y >> 2) * N + (x >> 2)] - mn) / (mx - mn) * L * .999, b = Math.floor(v);
    const t = tones[(v - b > .7 && b < L - 1 && ((x + y) & 1)) ? b + 1 : b], o = (y * S + x) * 4;
    D[o] = t[0]; D[o + 1] = t[1]; D[o + 2] = t[2]; D[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  stage.style.backgroundImage = `linear-gradient(to right,var(--grid) 1px,transparent 1px),linear-gradient(to bottom,var(--grid) 1px,transparent 1px),url(${c.toDataURL('image/png')})`;
}
function sizeCanvas(c, w, h) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
function drawRulers() {
  const T = state.theme, major = cam.z < .35 ? 400 : cam.z < .7 ? 200 : 100, minor = major / 5;
  for (const ax of ['x', 'y']) {
    const X = ax === 'x', c = X ? rxC : ryC, ctx = c.getContext('2d'), len = X ? vw : vh, c0 = X ? cam.x : cam.y, half = len / 2 / cam.z;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
    ctx.fillStyle = T.ink; ctx.globalAlpha = .93; X ? ctx.fillRect(0, 0, vw, RUL) : ctx.fillRect(0, 0, RUL, vh);
    ctx.strokeStyle = T.pop; ctx.lineWidth = 1; ctx.globalAlpha = .7; ctx.beginPath();
    const labels = [];
    for (let w = Math.floor((c0 - half) / minor) * minor; w <= c0 + half; w += minor) {
      const s = Math.round((w - c0) * cam.z + len / 2) + .5, M = w % major === 0, l = M ? RUL : 5;
      if (X) { ctx.moveTo(s, RUL); ctx.lineTo(s, RUL - l); } else { ctx.moveTo(RUL, s); ctx.lineTo(RUL - l, s); }
      if (M) labels.push([s, X ? w / 20 : -w / 20]);
    }
    ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = T.cream; ctx.font = '700 9px "JetBrains Mono",monospace';
    for (const [s, v] of labels) { if (X) ctx.fillText(v, s + 3, 9); else { ctx.save(); ctx.translate(9, s - 3); ctx.rotate(-Math.PI / 2); ctx.fillText(v, 0, 0); ctx.restore(); } }
    ctx.fillStyle = T.pop; const m = X ? mouse.x : mouse.y;
    if (m > RUL) { ctx.beginPath(); if (X) { ctx.moveTo(m - 5, RUL); ctx.lineTo(m + 5, RUL); ctx.lineTo(m, RUL - 7); } else { ctx.moveTo(RUL, m - 5); ctx.lineTo(RUL, m + 5); ctx.lineTo(RUL - 7, m); } ctx.fill(); }
  }
}
function drawMini() {
  const W = mini.clientWidth, H = mini.clientHeight; if (!W) return;
  const ctx = mini.getContext('2d'), T = state.theme, b = bounds(), k = Math.min((W - 12) / (b.x1 - b.x0), (H - 12) / (b.y1 - b.y0));
  const ox = (W - (b.x1 - b.x0) * k) / 2 - b.x0 * k, oy = (H - (b.y1 - b.y0) * k) / 2 - b.y0 * k;
  mini._k = k; mini._ox = ox; mini._oy = oy;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = T.pop; ctx.globalAlpha = .6; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
  for (const f of state.frames) ctx.strokeRect(f.x * k + ox, f.y * k + oy, f.w * k, f.h * k);
  ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = T.pop; ctx.fillRect(-620 * k + ox, -150 * k + oy, 1240 * k, 300 * k);
  for (const i of state.items) { const big = /project|about|resume|tools|image/.test(i.type), w = (big ? 380 : 120) * k, hh = (big ? 300 : 120) * k; ctx.fillStyle = big ? T.cream : T.rim; ctx.globalAlpha = big ? .95 : .6; ctx.fillRect(i.x * k + ox - w / 2, i.y * k + oy - hh / 2, w, hh); }
  ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
  ctx.strokeRect((cam.x - vw / 2 / cam.z) * k + ox, (cam.y - vh / 2 / cam.z) * k + oy, vw / cam.z * k, vh / cam.z * k);
}
function applyTheme() {
  const t = state.theme, r = document.documentElement.style;
  for (const k of ['bgD', 'bgL', 'sticker', 'rim', 'ink', 'cream', 'pop', 'fg']) r.setProperty('--' + k, t[k]);
  r.setProperty('--popInk', lum(t.pop) > .55 ? t.ink : t.cream);
  r.setProperty('--display', `"${t.font}","Fredoka One","Poppins Fat","Arial Black",Impact,system-ui,sans-serif`);
  $('#fRim').setAttribute('flood-color', t.rim); $('#fBlob').setAttribute('flood-color', t.sticker); $('#fInk').setAttribute('flood-color', t.ink);
  $('meta[name=theme-color]').setAttribute('content', t.bgD);
  document.title = state.meta.title || 'Portfolio';
  const fav = $('#fav'), ini = ((state.meta.owner || 'D').trim()[0] || 'D').toUpperCase();
  if (fav) fav.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${t.bgL}"/><text x="32" y="46" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="38" text-anchor="middle" fill="${t.pop}">${esc(ini)}</text></svg>`);
  buildCamo(); applyCam();
}

/* ---------- feedback, saving, undo ---------- */
let toastT, saveT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function touch() {
  state.savedAt = Date.now(); $('#status').textContent = 'Saving\u2026'; clearTimeout(saveT);
  saveT = setTimeout(() => store.set(KEY, state).then(ok => { $('#status').textContent = ok ? 'Saved in this browser \u2713' : 'Could not save here. Use Export.'; }), 350);
  drawMini();
}
const undoStack = [], redoStack = [];
const snap = () => JSON.stringify(Object.assign({}, state, { assets: undefined }));
function pushUndo() { const s = snap(); if (undoStack[undoStack.length - 1] === s) return; undoStack.push(s); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; }
function restore(s) { const a = state.assets; state = JSON.parse(s); state.assets = a; selId = null; closeModal(true); applyTheme(); renderAll(); touch(); }
function undo() { if (!undoStack.length) return toast('Nothing to undo'); redoStack.push(snap()); restore(undoStack.pop()); }
function redo() { if (!redoStack.length) return toast('Nothing to redo'); undoStack.push(snap()); restore(redoStack.pop()); }

/* ---------- files, links, prompts ---------- */
const readDataURL = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
function pickFile(accept, multiple) { return new Promise(res => { const i = h('input', { type: 'file', accept, multiple, style: 'display:none' }); i.addEventListener('change', () => { res(i.files.length ? Array.from(i.files) : null); i.remove(); }); i.addEventListener('cancel', () => { res(null); i.remove(); }); document.body.append(i); i.click(); }); }
function downscale(file, max) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88)); };
    im.onerror = () => { URL.revokeObjectURL(u); readDataURL(file).then(res, rej); }; im.src = u;
  });
}
async function addAsset(file) {
  const raw = /svg|gif/.test(file.type) || file.size < 600 * 1024;
  const id = 'a' + uid(); state.assets[id] = raw ? await readDataURL(file) : await downscale(file, 1800); return id;
}
function normHref(v) { v = (v || '').trim(); if (!v) return ''; if (/^(https?:|mailto:|tel:|#|asset:)/i.test(v)) return v; if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'mailto:' + v; if (/^\+?[\d\s-]{7,}$/.test(v)) return 'tel:' + v.replace(/\s+/g, ''); return 'https://' + v; }
const resolveHref = v => String(v || '').startsWith('asset:') ? (state.assets[v.slice(6)] || '') : (v || '');
function ask({ title, hint = '', value = '', placeholder = '', file = false }) {
  return new Promise(res => {
    const d = $('#ask'), inp = $('input', d); $('h4', d).textContent = title; $('p', d).textContent = hint; inp.value = value; inp.placeholder = placeholder;
    $('[data-v=file]', d).hidden = !file; d.returnValue = '';
    $$('[data-v]', d).forEach(b => b.onclick = () => d.close(b.dataset.v));
    d.onclose = () => res(d.returnValue === 'ok' ? { value: inp.value.trim() } : d.returnValue === 'file' ? { file: true } : null);
    d.showModal(); inp.select();
  });
}

/* ---------- editable text + image slots ---------- */
function makeEditable(el) { try { el.contentEditable = 'plaintext-only'; } catch (e) { el.contentEditable = 'true'; } }
function ed(tag, obj, key, o = {}) {
  const el = h(tag, { class: 'ed' + (o.multi ? ' multi' : '') + (o.class ? ' ' + o.class : ''), 'data-ph': o.ph || 'Type here\u2026', spellcheck: 'false' });
  el.textContent = obj[key] == null ? '' : obj[key];
  el._multi = !!o.multi;
  el._set = () => { let v = (o.multi ? el.innerText : el.textContent).replace(/\u00a0/g, ' '); if (!o.multi) v = v.replace(/\n/g, ' '); obj[key] = v; if (o.onInput) o.onInput(v, el); touch(); };
  el._done = () => { if (typeof obj[key] === 'string') obj[key] = obj[key].replace(/\s+$/, ''); };
  if (editing) makeEditable(el);
  return el;
}
function mediaSlot(obj, key, o = {}) {
  const box = h('div', { class: 'slot' + (o.free ? ' free' : '') + (o.class ? ' ' + o.class : '') });
  const set = async f => { if (!f) return; pushUndo(); obj[key] = await addAsset(f); paint(); touch(); if (o.onChange) o.onChange(); };
  const ui = h('div', { class: 'slot-ui eonly', 'data-nopan': '' });
  const paint = () => {
    const old = $('.slot-fill', box); if (old) old.remove();
    const src = obj[key] && state.assets[obj[key]], fill = h('div', { class: 'slot-fill' + (src ? '' : ' ph') });
    if (src) fill.append(h('img', { src, alt: o.alt || '', draggable: 'false' }));
    else { fill.innerHTML = o.placeholder ? o.placeholder() : art(o.art); fill.append(h('div', { class: 'ph-hint eonly' }, 'placeholder art \u00b7 drop your image here')); }
    box.prepend(fill);
    ui.textContent = '';
    ui.append(h('button', { type: 'button', html: icon('img') + (src ? 'Replace' : 'Add image'), onclick: async e => { e.stopPropagation(); const f = await pickFile('image/*'); if (f) set(f[0]); } }));
    if (src) ui.append(h('button', { type: 'button', title: 'Remove image', html: icon('x'), onclick: e => { e.stopPropagation(); pushUndo(); obj[key] = null; paint(); touch(); } }));
  };
  paint(); box.append(ui);
  box.addEventListener('dragover', e => { if (editing) { e.preventDefault(); e.stopPropagation(); box.classList.add('drop'); } });
  box.addEventListener('dragleave', () => box.classList.remove('drop'));
  box.addEventListener('drop', e => { if (!editing) return; e.preventDefault(); e.stopPropagation(); box.classList.remove('drop'); set(Array.from(e.dataTransfer.files).find(f => f.type.startsWith('image/'))); });
  return box;
}
