/* ---------- edit mode UI ---------- */
function setEditing(on) {
  if (locked) return;
  editing = on; document.body.classList.toggle('editing', on); selId = null; closePanel(); closeModal(true); renderAll();
  if (on && !setEditing.seen) { setEditing.seen = true; toast('Edit mode: click any text to rewrite it. Select things to move, resize, duplicate or delete them. Changes save in this browser.', 5600); }
}
function renderEditbar() {
  const B = (html, title, fn, cls) => h('button', { type: 'button', class: cls, title, html, onclick: fn });
  const bar = $('#editbar'); bar.textContent = '';
  bar.append(
    B(icon('plus') + 'Project', 'Add a project card', () => addItem(newProject())),
    B(icon('plus') + 'Note', 'Add a text note', () => addItem({ type: 'note', color: 'pop', title: 'A note', body: 'Write anything here.', r: 2 })),
    B(icon('plus') + 'Label', 'Add a section label', () => addItem({ type: 'label', text: 'New  |  Section' })),
    B(icon('img') + 'Image', 'Add an image', async () => { const f = await pickFile('image/*', true); if (!f) return; for (const x of f) addItem({ type: 'image', img: await addAsset(x), caption: '' }); }),
    B('\u2726 Sticker', 'Add a sticker', () => togglePanel('stickers')),
    h('i', { class: 'sep' }),
    B(icon('color') + 'Theme', 'Colours, font and page settings', () => togglePanel('theme')),
    B(icon('undo'), 'Undo (Ctrl/\u2318 + Z)', undo), B(icon('redo'), 'Redo', redo),
    h('i', { class: 'sep' }),
    B(icon('down') + 'Export', 'Download your page', () => togglePanel('export'), 'pri'));
  $('#editBtn').innerHTML = editing ? icon('check') + 'Done' : icon('pen') + 'Edit page';
}
function renderAll() { renderWorld(); renderNav(); renderEditbar(); }

let panelName = null;
function closePanel() { panelName = null; $('#panel').hidden = true; }
function togglePanel(name) { if (panelName === name) return closePanel(); panelName = name; const p = $('#panel'); p.textContent = ''; p.hidden = false; PANELS[name](p); }
function download(name, text, type) { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
function buildHTML(lock) {
  const out = JSON.parse(JSON.stringify(state)); out.settings = Object.assign({}, out.settings, { locked: !!lock }); out.savedAt = Date.now();
  const refs = JSON.stringify(Object.assign({}, out, { assets: undefined }));
  for (const id of Object.keys(out.assets)) if (!refs.includes(id)) delete out.assets[id];
  const json = JSON.stringify(out).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return TEMPLATE.replace(/(<script id="seed" type="application\/json">)[\s\S]*?(<\/script>)/, (m, a, b) => a + json + b).replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(out.meta.title) + '<' + '/title>').replace(/(<meta property="og:title" content=")[^"]*(")/, (m, a, b) => a + esc(out.meta.title) + b);
}
function normalize(s) {
  const d = defaultState();
  s.meta = Object.assign({}, d.meta, s.meta); s.settings = Object.assign({}, d.settings, s.settings); s.theme = Object.assign({}, d.theme, s.theme);
  s.hero = Object.assign({}, d.hero, s.hero); s.frames = s.frames || d.frames; s.items = s.items || []; s.assets = s.assets || {}; s.siteId = s.siteId || d.siteId;
  return s;
}
const PANELS = {
  theme(p) {
    const sw = h('div', { class: 'swatches' });
    for (const k in THEMES) { const t = THEMES[k]; sw.append(h('button', { class: 'sw' + (state.theme.preset === k ? ' on' : ''), type: 'button', style: `--a:${t.c.bgL};--b:${t.c.pop};--c:${t.c.bgD}`, onclick: () => { pushUndo(); Object.assign(state.theme, t.c, { preset: k }); applyTheme(); touch(); panelName = null; togglePanel('theme'); } }, t.name)); }
    const cols = h('div', { class: 'fields' });
    [['bgD', 'Canvas dark'], ['bgL', 'Canvas light'], ['sticker', 'Name sticker'], ['rim', 'Sticker rim'], ['pop', 'Pop colour'], ['cream', 'Light'], ['ink', 'Ink'], ['fg', 'Canvas text']].forEach(([k, l]) => {
      const i = h('input', { type: 'color', value: state.theme[k] });
      i.addEventListener('pointerdown', pushUndo);
      i.addEventListener('input', () => { state.theme[k] = i.value; state.theme.preset = 'custom'; applyTheme(); touch(); });
      cols.append(h('label', {}, l, i));
    });
    const font = h('select', {}, FONTS.map(f => h('option', { value: f, selected: f === state.theme.font }, f + (BUILT_IN.includes(f) ? ' (built in)' : ' (Google Fonts)'))));
    font.addEventListener('change', () => { pushUndo(); state.theme.font = font.value; applyTheme(); touch(); document.fonts.load('40px "' + font.value + '"').then(selLabel, () => { }); });
    const owner = h('input', { type: 'text', value: state.meta.owner }), title = h('input', { type: 'text', value: state.meta.title });
    owner.addEventListener('input', () => { state.meta.owner = owner.value; renderNav(); touch(); });
    title.addEventListener('input', () => { state.meta.title = title.value; document.title = title.value; touch(); });
    p.append(h('h5', {}, 'Theme'), sw, h('h5', {}, 'Colours'), cols, h('h5', {}, 'Type & page'),
      h('div', { class: 'fields' }, h('label', { class: 'wide' }, 'Display font', font), h('label', { class: 'wide' }, 'Your name', owner), h('label', { class: 'wide' }, 'Browser tab title', title)));
  },
  stickers(p) {
    const kinds = { spark: 0, smile: 0, flower: 0, heart: 0, arrow: 0, squiggle: 0, burst: 'NEW', eyes: 0, cursor: 'You', bubble: 'hello!', badge: 'MADE WITH LOVE \u2726 SAY HELLO \u2726 ' };
    const g = h('div', { class: 'stkgrid' });
    for (const k in kinds) g.append(h('button', { type: 'button', title: k, html: STK[k] ? STK[k]() : k, onclick: () => { addItem({ type: 'sticker', kind: k, text: kinds[k] || '' }); closePanel(); } }));
    p.append(h('h5', {}, 'Stickers'), g);
  },
  export(p) {
    const B = (t, s, fn, cls) => h('button', { type: 'button', class: cls, onclick: fn }, t, h('small', {}, s));
    p.append(h('h5', {}, 'Download your page'), h('div', { class: 'list' },
      B('Publish version', 'One index.html with your edits baked in and the Edit button hidden. Upload it to any host. Add ?edit to the URL to edit it again.', () => { download('index.html', buildHTML(true), 'text/html'); toast('Downloaded index.html, ready to host.'); }, 'pri'),
      B('Editable copy', 'Same file, with the Edit button showing. Good for working across computers.', () => { download('portfolio-editable.html', buildHTML(false), 'text/html'); toast('Downloaded an editable copy.'); }),
      B('Backup data (.json)', 'Just your content and images.', () => download('portfolio-backup.json', JSON.stringify(state), 'application/json')),
      B('Restore from backup', 'Load a .json backup into this page.', async () => { const f = await pickFile('.json,application/json'); if (!f) return; try { const d = JSON.parse(await f[0].text()); if (!d.items) throw 0; pushUndo(); state = normalize(d); applyTheme(); renderAll(); touch(); toast('Backup restored.'); } catch (e) { toast('That file is not a portfolio backup.'); } }),
      B('Reset to starter', 'Throw away the edits saved in this browser.', () => { if (!confirm('Reset the page to its starting content? Edits saved in this browser will be removed.')) return; pushUndo(); const a = state.assets; state = normalize(SEED ? JSON.parse(JSON.stringify(SEED)) : defaultState()); if (!SEED) state.assets = a; applyTheme(); renderAll(); touch(); closePanel(); })));
  }
};

/* ---------- boot ---------- */
function resize() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  sizeCanvas(rxC, vw, RUL); sizeCanvas(ryC, RUL, vh); sizeCanvas(mini, mini.clientWidth, mini.clientHeight);
  if (state) { clampCam(); applyCam(); }
}
async function init() {
  try { SEED = JSON.parse($('#seed').textContent || 'null'); } catch (e) { SEED = null; }
  locked = !!(SEED && SEED.settings && SEED.settings.locked) && !new URLSearchParams(location.search).has('edit');
  KEY = 'state:' + ((SEED && SEED.siteId) || 'dv-playground');
  await store.open();
  const local = locked ? null : await store.get(KEY);
  state = normalize(SEED && (!local || (SEED.savedAt || 0) >= (local.savedAt || 0)) ? JSON.parse(JSON.stringify(SEED)) : (local || defaultState()));
  resize(); cam.x = 0; cam.y = 20; cam.z = homeZoom();
  applyTheme(); renderAll();
  $('#editBtn').hidden = locked; $('#editBtn').onclick = () => setEditing(!editing);
  $('#homeBtn').innerHTML = icon('move'); $('#homeBtn').onclick = goHome;
  $('#zIn').onclick = () => zoomAt(vw / 2, vh / 2, 1.25); $('#zOut').onclick = () => zoomAt(vw / 2, vh / 2, .8); $('#zPct').onclick = () => flyTo({ x: cam.x, y: cam.y, z: 1 }, 400);
  const go = e => { const r = mini.getBoundingClientRect(); cancelAnim(); cam.x = (e.clientX - r.left - mini._ox) / mini._k; cam.y = (e.clientY - r.top - mini._oy) / mini._k; clampCam(); applyCam(); };
  mini.addEventListener('pointerdown', e => { mini.setPointerCapture(e.pointerId); mini._d = true; go(e); });
  mini.addEventListener('pointermove', e => { if (mini._d) go(e); });
  mini.addEventListener('pointerup', () => { mini._d = false; });
  modal.addEventListener('pointerdown', e => { if (e.target === modal) closeModal(); });
  window.addEventListener('resize', resize);
  document.body.classList.add('intro'); setTimeout(() => document.body.classList.remove('intro'), 2800);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { selLabel(); drawRulers(); });
  const hs = location.hash.slice(1); if (state.frames.some(f => f.id === hs)) setTimeout(() => goFrame(hs), 1500);
  if (!locked && new URLSearchParams(location.search).has('edit')) setTimeout(() => setEditing(true), 2900);
  window.Playground = { get state() { return state; }, buildHTML, setEditing, goFrame, goHome, openProject };
}
init();
