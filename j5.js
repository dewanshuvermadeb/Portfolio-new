/* ---------- item operations ---------- */
function select(id) { selId = id; $$('.item.sel', world).forEach(n => n.classList.remove('sel')); const n = id && nodeOf(id); if (n) n.classList.add('sel'); }
function addItem(it) {
  pushUndo(); it.id = uid(); it.x = Math.round(cam.x + (Math.random() - .5) * 80); it.y = Math.round(cam.y + (Math.random() - .5) * 60); it.s = it.s || 1; it.r = it.r || 0;
  state.items.push(it); renderWorld(); select(it.id); const n = nodeOf(it.id); if (n) n.classList.add('pop'); touch(); return it;
}
function duplicate(id) { const it = byId(id); if (!it) return; pushUndo(); const c = JSON.parse(JSON.stringify(it)); c.id = uid(); c.x += 50; c.y += 50; state.items.push(c); renderWorld(); select(c.id); touch(); }
function removeItem(id) { const i = state.items.findIndex(x => x.id === id); if (i < 0) return; pushUndo(); state.items.splice(i, 1); selId = null; renderWorld(); touch(); toast('Deleted. Ctrl/\u2318 + Z brings it back.'); }
function toFront(id) { const i = state.items.findIndex(x => x.id === id); if (i < 0) return; pushUndo(); state.items.push(state.items.splice(i, 1)[0]); renderWorld(); select(id); touch(); }
const newProject = () => ({ type: 'project', r: Math.round((Math.random() - .5) * 6), art: 1 + Math.floor(Math.random() * 12), title: 'New project', tags: 'Tag \u00b7 Tag', role: 'Visual Design', client: 'Team / Client', year: String(new Date().getFullYear()), desc: DESC, link: '', linkLabel: 'View full project', img: null, gallery: [] });

/* ---------- pointer: pan, pinch, drag items, handles ---------- */
const pts = new Map(); let drag = null, suppressClick = false, fxQ = false;
function fx() {
  if (fxQ) return; fxQ = true;
  requestAnimationFrame(() => {
    fxQ = false; drawRulers();
    for (const eye of $$('.eye', world)) { const r = eye.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, a = Math.atan2(mouse.y - cy, mouse.x - cx), d = Math.min(1, Math.hypot(mouse.x - cx, mouse.y - cy) / 140) * 55; eye.firstElementChild.style.transform = `translate(${Math.cos(a) * d}%,${Math.sin(a) * d}%)`; }
  });
}
function startItemDrag(e, it) { drag = { type: 'item', it, el: nodeOf(it.id), sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, on: false }; }
function startHandle(kind, e, it, fNode) {
  const f = fNode && state.frames.find(q => q.id === fNode.dataset.fid);
  if (kind === 'move' && it) return startItemDrag(e, it);
  if ((kind === 'rot' || kind === 'scl') && it) { const c = w2s(it.x, it.y); drag = { type: kind, it, el: nodeOf(it.id), c, a0: Math.atan2(e.clientY - c.y, e.clientX - c.x), r0: it.r || 0, d0: Math.hypot(e.clientX - c.x, e.clientY - c.y) || 1, s0: it.s || 1 }; }
  else if (kind === 'frame-move' && f) drag = { type: 'fmove', f, el: fNode, sx: e.clientX, sy: e.clientY, ox: f.x, oy: f.y, kids: state.items.filter(i => i.x >= f.x && i.x <= f.x + f.w && i.y >= f.y && i.y <= f.y + f.h).map(i => ({ i, ox: i.x, oy: i.y, el: nodeOf(i.id) })) };
  else if (kind === 'frame-size' && f) drag = { type: 'fsize', f, el: fNode, sx: e.clientX, sy: e.clientY, ow: f.w, oh: f.h };
}
stage.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  suppressClick = false; closePanel();
  const t = e.target, node = t.closest('.item'), it = node && byId(node.dataset.id), hd = t.closest('[data-handle]');
  if (editing) {
    if (hd) { e.preventDefault(); if (it && it.id !== selId) select(it.id); startHandle(hd.dataset.handle, e, it, t.closest('.frame')); return; }
    if (it && it.id !== selId) select(it.id);
    if (t.closest('.ed,input,select,button,a,[data-nopan]')) return;
    if (it) { startItemDrag(e, it); return; }
  } else if (it && it.type === 'sticker') { startItemDrag(e, it); return; }
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 1) { cancelAnim(); drag = { type: 'pan', lx: e.clientX, ly: e.clientY, moved: 0, t: performance.now(), vx: 0, vy: 0, empty: !node }; }
  else if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; }
});
window.addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY; fx();
  if (!drag) return;
  const d = drag, begin = () => { if (!d.on) { d.on = true; suppressClick = true; if (editing) pushUndo(); if (d.el) d.el.classList.add('dragging'); } };
  if (d.type === 'pan') {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const dx = e.clientX - d.lx, dy = e.clientY - d.ly, now = performance.now(), dt = Math.max(1, now - d.t);
    d.lx = e.clientX; d.ly = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy); d.t = now;
    if (d.moved > 5) { stage.classList.add('panning'); suppressClick = true; }
    d.vx = .7 * d.vx + .3 * dx / dt; d.vy = .7 * d.vy + .3 * dy / dt;
    cam.x -= dx / cam.z; cam.y -= dy / cam.z; clampCam(); applyCam();
  } else if (d.type === 'pinch') {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const [a, b] = [...pts.values()]; if (!b) return;
    const nd = Math.hypot(a.x - b.x, a.y - b.y) || 1, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    cam.x -= (cx - d.cx) / cam.z; cam.y -= (cy - d.cy) / cam.z; zoomAt(cx, cy, nd / d.d); d.d = nd; d.cx = cx; d.cy = cy; suppressClick = true;
  } else if (d.type === 'item') {
    if (!d.on && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 4) return; begin();
    d.it.x = Math.round(d.ox + (e.clientX - d.sx) / cam.z); d.it.y = Math.round(d.oy + (e.clientY - d.sy) / cam.z); place(d.el, d.it);
  } else if (d.type === 'rot') {
    begin(); let r = d.r0 + (Math.atan2(e.clientY - d.c.y, e.clientX - d.c.x) - d.a0) * 180 / Math.PI;
    r = e.shiftKey ? Math.round(r / 15) * 15 : Math.abs(r) < 2.5 ? 0 : Math.round(r * 10) / 10; d.it.r = r; place(d.el, d.it);
  } else if (d.type === 'scl') {
    begin(); d.it.s = Math.round(clamp(d.s0 * Math.hypot(e.clientX - d.c.x, e.clientY - d.c.y) / d.d0, .25, 5) * 100) / 100; place(d.el, d.it);
  } else if (d.type === 'fmove') {
    begin(); const dx = Math.round((e.clientX - d.sx) / cam.z), dy = Math.round((e.clientY - d.sy) / cam.z);
    d.f.x = d.ox + dx; d.f.y = d.oy + dy; d.el.style.left = d.f.x + 'px'; d.el.style.top = d.f.y + 'px';
    for (const k of d.kids) { k.i.x = k.ox + dx; k.i.y = k.oy + dy; if (k.el) place(k.el, k.i); }
  } else if (d.type === 'fsize') {
    begin(); d.f.w = Math.max(300, Math.round(d.ow + (e.clientX - d.sx) / cam.z)); d.f.h = Math.max(240, Math.round(d.oh + (e.clientY - d.sy) / cam.z)); d.el.style.width = d.f.w + 'px'; d.el.style.height = d.f.h + 'px';
  }
});
function endPointer(e) {
  pts.delete(e.pointerId); const d = drag; if (!d) return;
  if (d.type === 'pinch') { drag = pts.size === 1 ? { type: 'pan', lx: [...pts.values()][0].x, ly: [...pts.values()][0].y, moved: 9, t: performance.now(), vx: 0, vy: 0 } : null; return; }
  drag = null; stage.classList.remove('panning');
  if (d.type === 'pan') { if (d.moved > 5 && performance.now() - d.t < 80 && Math.hypot(d.vx, d.vy) > .15) glide(d.vx, d.vy); else if (d.moved <= 5 && editing && d.empty) select(null); return; }
  if (d.el) d.el.classList.remove('dragging');
  if (d.on) { if (editing) touch(); else if (d.type === 'item') { d.el.classList.remove('wig'); void d.el.offsetWidth; d.el.classList.add('wig'); } drawMini(); }
}
window.addEventListener('pointerup', endPointer); window.addEventListener('pointercancel', endPointer);
stage.addEventListener('click', e => { if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; } }, true);
stage.addEventListener('wheel', e => {
  e.preventDefault(); cancelAnim(); const u = e.deltaMode ? 32 : 1;
  if (e.ctrlKey || e.metaKey) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * u * .0022));
  else { cam.x += e.deltaX * u / cam.z; cam.y += e.deltaY * u / cam.z; clampCam(); applyCam(); }
}, { passive: false });
stage.addEventListener('dragover', e => { if (editing) e.preventDefault(); });
stage.addEventListener('drop', async e => {
  if (!editing) return; e.preventDefault();
  const fs = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')); if (!fs.length) return;
  pushUndo(); const p = s2w(e.clientX, e.clientY); let n = 0;
  for (const f of fs) { state.items.push({ id: uid(), type: 'image', x: Math.round(p.x + n * 40), y: Math.round(p.y + n * 40), r: 0, s: 1, img: await addAsset(f), caption: '' }); n++; }
  renderWorld(); touch();
});
world.addEventListener('pointermove', e => {
  if (editing || drag || e.pointerType !== 'mouse') return; const c = e.target.closest('.card'); if (!c) return;
  const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
  if (!c._lv) { c._lv = true; c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }); }
});

/* ---------- text editing plumbing ---------- */
document.addEventListener('input', e => { const el = e.target.closest && e.target.closest('.ed'); if (el && el._set) el._set(); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('.ed'); if (el && editing) pushUndo(); });
document.addEventListener('focusout', e => { const el = e.target.closest && e.target.closest('.ed'); if (el && el._done) el._done(); });
document.addEventListener('paste', e => { const el = e.target.closest && e.target.closest('.ed'); if (el && el.contentEditable === 'true') { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } });
const isTyping = () => { const a = document.activeElement; return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
window.addEventListener('keydown', e => {
  if ($('#ask').open) return;
  const typing = isTyping(), mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), el = e.target.closest && e.target.closest('.ed');
  if (el && e.key === 'Enter' && !el._multi) { e.preventDefault(); el.blur(); return; }
  if (e.key === 'Escape') { if (typing) document.activeElement.blur(); else if (openId) closeModal(); else if (!$('#panel').hidden) closePanel(); else if (selId) select(null); return; }
  if (typing) return;
  if (editing && mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (editing && mod && k === 'y') { e.preventDefault(); redo(); return; }
  if (openId) { if (e.key === 'ArrowRight') modal._step(1); if (e.key === 'ArrowLeft') modal._step(-1); return; }
  if (mod) { if (editing && selId && k === 'd') { e.preventDefault(); duplicate(selId); } return; }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (editing && selId) {
    const it = byId(selId);
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeItem(selId); return; }
    if (arrows && it) { e.preventDefault(); pushUndo(); const n = e.shiftKey ? 10 : 1; it.x += arrows[0] * n; it.y += arrows[1] * n; place(nodeOf(selId), it); touch(); return; }
  }
  if (arrows) { e.preventDefault(); const n = (e.shiftKey ? 320 : 110) / cam.z; cancelAnim(); cam.x += arrows[0] * n; cam.y += arrows[1] * n; clampCam(); applyCam(); return; }
  if (k === '+' || k === '=') zoomAt(vw / 2, vh / 2, 1.2);
  else if (k === '-') zoomAt(vw / 2, vh / 2, 1 / 1.2);
  else if (k === '0' || k === 'h') goHome();
  else if (/^[1-9]$/.test(k) && state.hero.nav[k - 1]) goFrame(state.hero.nav[k - 1].to);
  else if (k === 'e' && !locked) setEditing(!editing);
});
