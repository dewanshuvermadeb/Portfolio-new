/* ---------- link buttons (anchor when viewing, editable chip when editing) ---------- */
function linkCtl(obj, hk, lk, o = {}) {
  const raw = String(obj[hk] || ''), isFile = raw.startsWith('asset:');
  if (!editing) {
    if (!raw) return o.showUnset ? h('button', { class: 'btn unset', type: 'button', onclick: () => toast('This link has not been added yet.') }, obj[lk] || 'Link') : null;
    const a = h('a', { class: 'btn ' + (o.class || ''), href: resolveHref(raw), target: '_blank', rel: 'noopener' }, obj[lk] || 'Link', h('span', { html: icon(o.file ? 'down' : 'open') }));
    if (isFile) a.setAttribute('download', obj[hk + 'Name'] || 'file');
    if (/^(mailto:|tel:|#)/.test(raw)) a.removeAttribute('target');
    return a;
  }
  const w = h('span', { class: 'btn ' + (o.class || '') + (raw ? '' : ' unset') }, ed('span', obj, lk, { ph: 'Label' }));
  w.append(h('button', {
    class: 'mini', type: 'button', 'data-nopan': '', title: raw ? 'Link: ' + (isFile ? 'uploaded file' : raw) : 'Set the link', html: icon('link'), onclick: async e => {
      e.stopPropagation();
      const r = await ask({ title: 'Where should \u201c' + (obj[lk] || 'this') + '\u201d go?', hint: o.file ? 'Paste a link, or upload a file such as your CV as a PDF.' : 'Paste a URL or an email address. Leave empty to remove the link.', value: isFile ? '' : raw, placeholder: 'https://\u2026 or you@mail.com', file: o.file });
      if (!r) return; pushUndo();
      if (r.file) { const f = await pickFile(o.accept || '*/*'); if (!f) return; const id = 'a' + uid(); state.assets[id] = await readDataURL(f[0]); obj[hk] = 'asset:' + id; obj[hk + 'Name'] = f[0].name; }
      else obj[hk] = normHref(r.value);
      touch(); toast(obj[hk] ? 'Link saved' : 'Link cleared'); if (o.onChange) o.onChange();
    }
  }));
  if (o.onRemove) w.append(h('button', { class: 'mini', type: 'button', 'data-nopan': '', title: 'Remove', html: icon('x'), onclick: e => { e.stopPropagation(); o.onRemove(); } }));
  return w;
}

/* ---------- item builders ---------- */
const projNo = it => state.items.filter(p => p.type === 'project').indexOf(it) + 1;
const BUILD = {
  project(it) {
    const card = h('div', { class: 'card', tabindex: '0', role: 'button', 'aria-label': 'Open project: ' + it.title },
      h('span', { class: 'num' }, String(projNo(it)).padStart(2, '0')),
      mediaSlot(it, 'img', { art: it.art, alt: it.title }),
      h('div', { class: 'cap' }, ed('h3', it, 'title', { ph: 'Project title' }), ed('p', it, 'tags', { class: 'tags', ph: 'Tags \u00b7 go \u00b7 here' })),
      h('button', { class: 'open', type: 'button', title: 'Open project', 'data-nopan': '', html: icon('open'), onclick: e => { e.stopPropagation(); openProject(it.id); } }));
    card.addEventListener('click', () => { if (!editing) openProject(it.id); });
    card.addEventListener('keydown', e => { if (e.key === 'Enter' && !editing && e.target === card) openProject(it.id); });
    return card;
  },
  label: it => h('div', { class: 'lab' }, h('i', { html: '\u2726' }), ed('span', it, 'text', { ph: 'Section label' })),
  note: it => h('div', { class: 'note c-' + (it.color || 'pop') }, ed('h4', it, 'title', { ph: 'Title' }), ed('p', it, 'body', { multi: true, ph: 'Write something\u2026' })),
  image: it => h('div', { class: 'pic' }, mediaSlot(it, 'img', { art: it.art || 3, free: true }), ed('p', it, 'caption', { class: 'capline', ph: 'Caption (optional)' })),
  sticker(it) {
    const k = it.kind;
    if (k === 'eyes') return h('div', { class: 'eyes' }, h('div', { class: 'eye' }, h('i', { class: 'pupil' })), h('div', { class: 'eye' }, h('i', { class: 'pupil' })));
    if (k === 'cursor') return h('div', { class: 'cur' }, h('span', { html: STK.cursor() }), ed('span', it, 'text', { class: 'cur-tag', ph: 'Name' }));
    if (k === 'bubble') return h('div', { class: 'bubble' }, ed('span', it, 'text', { multi: true, ph: 'Say something' }));
    if (k === 'badge') return h('div', { class: 'badge', html: badgeSVG(it) });
    if (k === 'burst') return h('div', { class: 'burst' }, h('span', { html: STK.burst() }), ed('b', it, 'text', { ph: 'NEW' }));
    return h('div', { class: 'stk', html: (STK[k] || STK.spark)() });
  },
  about(it) {
    const links = h('div', { class: 'links' });
    it.links.forEach((l, i) => { const c = linkCtl(l, 'href', 'label', { showUnset: true, onChange: () => refreshItem(it.id), onRemove: () => { pushUndo(); it.links.splice(i, 1); refreshItem(it.id); touch(); } }); if (c) links.append(c); });
    links.append(h('button', { class: 'ghost eonly', type: 'button', 'data-nopan': '', html: icon('plus') + ' Add link', onclick: () => { pushUndo(); it.links.push({ label: 'New link', href: '' }); refreshItem(it.id); touch(); } }));
    return h('div', { class: 'about' },
      h('div', { class: 'photo' }, mediaSlot(it, 'img', { placeholder: avatarSVG, alt: 'Portrait' }), h('i', { class: 'tape' })),
      h('div', { class: 'about-txt' }, ed('div', it, 'kicker', { class: 'kicker' }), ed('h2', it, 'title'), ed('p', it, 'bio', { multi: true }), h('div', { class: 'now' }, h('i', { class: 'dot' }), ed('span', it, 'now')), links));
  },
  resume(it) {
    const rows = h('div', { class: 'rows' });
    it.rows.forEach((r, i) => rows.append(h('div', { class: 'row' }, ed('div', r, 'when', { class: 'when', ph: 'Year' }),
      h('div', {}, ed('h4', r, 'role', { ph: 'Role' }), ed('div', r, 'org', { class: 'org', ph: 'Company' }), ed('p', r, 'desc', { multi: true, ph: 'What you did' })),
      h('button', { class: 'mini eonly', type: 'button', 'data-nopan': '', title: 'Remove this row', html: icon('x'), onclick: () => { pushUndo(); it.rows.splice(i, 1); refreshItem(it.id); touch(); } }))));
    return h('div', { class: 'resume' },
      h('div', { class: 'res-head' }, ed('h2', it, 'title'), linkCtl(it, 'cv', 'cvLabel', { file: true, accept: '.pdf,application/pdf,image/*', class: 'dark', onChange: () => refreshItem(it.id) })),
      ed('p', it, 'intro', { multi: true, class: 'res-intro' }), rows,
      h('button', { class: 'ghost dark eonly', type: 'button', 'data-nopan': '', html: icon('plus') + ' Add row', onclick: () => { pushUndo(); it.rows.push({ when: 'Year', role: 'Role', org: 'Company', desc: 'What you did.' }); refreshItem(it.id); touch(); } }));
  },
  tools(it) {
    const body = editing ? [ed('p', it, 'list', { class: 'chipline', ph: 'Figma, Photoshop\u2026' }), h('small', {}, 'separate with commas')]
      : [h('div', { class: 'chips' }, String(it.list || '').split(',').map(s => s.trim()).filter(Boolean).map(s => h('span', {}, s)))];
    return h('div', { class: 'tools' }, ed('h4', it, 'title'), body);
  }
};

function place(el, it) { el.style.left = it.x + 'px'; el.style.top = it.y + 'px'; el.style.setProperty('--r', (it.r || 0) + 'deg'); el.style.setProperty('--s', it.s || 1); el.style.setProperty('--is', (1 / (it.s || 1)).toFixed(4)); }
function chromeEl(it) {
  const B = (ic, title, fn) => h('button', { type: 'button', title, html: icon(ic), onclick: e => { e.stopPropagation(); fn(); } });
  const tb = h('div', { class: 'tb' }, h('button', { class: 'grip', type: 'button', title: 'Drag to move', 'data-handle': 'move', html: icon('move') + 'move' }));
  if (it.type === 'project') tb.append(B('pen', 'Edit project details', () => openProject(it.id)));
  if (it.type === 'note') tb.append(B('color', 'Change colour', () => { pushUndo(); it.color = NOTE_COLORS[(NOTE_COLORS.indexOf(it.color) + 1) % NOTE_COLORS.length]; refreshItem(it.id); touch(); }));
  if (it.type === 'sticker' && it.kind === 'badge') tb.append(B('pen', 'Edit badge text', async () => { const r = await ask({ title: 'Badge text', hint: 'Runs around the circle.', value: it.text }); if (r) { pushUndo(); it.text = r.value; refreshItem(it.id); touch(); } }));
  tb.append(B('dup', 'Duplicate', () => duplicate(it.id)), B('front', 'Bring to front', () => toFront(it.id)), B('del', 'Delete', () => removeItem(it.id)));
  return h('div', { class: 'chrome', 'data-nopan': '' }, tb, h('div', { class: 'knob rot', 'data-handle': 'rot', title: 'Rotate' }), h('div', { class: 'knob scl', 'data-handle': 'scl', title: 'Resize' }));
}
function itemEl(it) {
  const el = h('div', { class: 'item t-' + it.type + (it.id === selId ? ' sel' : ''), 'data-id': it.id });
  place(el, it); el.append((BUILD[it.type] || BUILD.note)(it));
  if (editing) el.append(chromeEl(it));
  return el;
}
function refreshItem(id) { const it = byId(id), old = nodeOf(id); if (it && old) old.replaceWith(itemEl(it)); }
function frameEl(f) {
  return h('div', { class: 'frame', 'data-fid': f.id, style: `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px` },
    h('div', { class: 'fname' }, h('span', { class: 'fico', 'data-handle': 'frame-move', title: editing ? 'Drag to move this section' : '', html: '\u25a2' }), ed('span', f, 'name', { ph: 'Section' })),
    h('div', { class: 'knob fr eonly', 'data-handle': 'frame-size', title: 'Resize section' }));
}
function heroEl() {
  const H = state.hero, name = ed('h1', H, 'name', { class: 'wm-name', ph: 'YOUR NAME' });
  if (!editing) { name.textContent = ''; [...(H.name || '')].forEach((c, i) => { const s = h('span', { class: 'ch', style: `--i:${i};--rot:${((i * 37) % 7 - 3) * .9}deg;--dy:${((i * 53) % 5 - 2) * 2.2}px` }); s.textContent = c === ' ' ? '\u00a0' : c; s.addEventListener('pointerenter', () => { s.classList.remove('boing'); void s.offsetWidth; s.classList.add('boing'); }); name.append(s); }); }
  const pills = h('div', { class: 'pills' }, H.nav.map(n => editing
    ? h('span', { class: 'pill' }, ed('span', n, 'label', { ph: 'Label', onInput: renderNav }))
    : h('button', { class: 'pill', type: 'button', onclick: () => goFrame(n.to) }, n.label)));
  return h('section', { class: 'hero', id: 'hero' },
    h('div', { class: 'wm' }, name, ed('div', H, 'tag', { class: 'wm-tag', ph: 'TAG' }), h('div', { class: 'selbox' }, h('i'), h('i'), h('i'), h('i'), h('b', {}, ''))),
    ed('p', H, 'tagline', { class: 'tagline', multi: true, ph: 'One line about you' }), pills);
}
function renderWorld() {
  world.textContent = '';
  for (const f of state.frames) world.append(frameEl(f));
  world.append(heroEl());
  for (const it of state.items) world.append(itemEl(it));
  selLabel();
}
function selLabel() { const n = $('.wm-name', world), b = $('.selbox b', world); if (n && b) b.textContent = Math.round(n.offsetWidth) + ' \u00d7 ' + Math.round(n.offsetHeight); }
function renderNav() {
  const nav = $('#topnav'); nav.textContent = '';
  const ini = (state.meta.owner || '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '\u2726';
  nav.append(h('button', { class: 'logo', type: 'button', title: 'Home', onclick: goHome }, ini));
  for (const n of state.hero.nav) nav.append(h('button', { type: 'button', 'data-to': n.to, class: n.to === navOn ? 'on' : '', onclick: () => goFrame(n.to) }, n.label));
}

/* ---------- project case-study sheet ---------- */
function openProject(id) {
  const it = byId(id); if (!it || it.type !== 'project') return;
  if (openId && openId !== id) refreshItem(openId);
  openId = id; closePanel();
  const projs = state.items.filter(i => i.type === 'project'), ix = projs.indexOf(it), pad = n => String(n).padStart(2, '0');
  const gal = h('div', { class: 'm-gal' });
  const paintGal = () => { gal.textContent = ''; (it.gallery || []).forEach((aid, i) => { if (state.assets[aid]) gal.append(h('figure', {}, h('img', { src: state.assets[aid], alt: '' }), h('button', { class: 'mini eonly', type: 'button', title: 'Remove', html: icon('x'), onclick: () => { pushUndo(); it.gallery.splice(i, 1); paintGal(); touch(); } }))); }); };
  paintGal();
  const media = h('div', { class: 'm-media' }, mediaSlot(it, 'img', { art: it.art, alt: it.title }), gal,
    h('button', { class: 'ghost dark eonly', type: 'button', html: icon('plus') + ' Add more images', onclick: async () => { const fs = await pickFile('image/*', true); if (!fs) return; pushUndo(); it.gallery = it.gallery || []; for (const f of fs) it.gallery.push(await addAsset(f)); paintGal(); touch(); } }));
  const step = d => openProject(projs[(ix + d + projs.length) % projs.length].id);
  const side = h('div', { class: 'm-side' },
    h('div', { class: 'm-top' }, h('span', { class: 'm-kicker' }, 'Project ' + pad(ix + 1) + ' / ' + pad(projs.length)), h('button', { class: 'm-close', type: 'button', title: 'Close (Esc)', html: icon('x'), onclick: () => closeModal() })),
    ed('h2', it, 'title', { ph: 'Project title' }), ed('p', it, 'tags', { class: 'm-tags', ph: 'Tags' }),
    h('dl', { class: 'm-meta' }, [['Role', 'role'], ['Client', 'client'], ['Year', 'year']].map(([l, k]) => [h('dt', {}, l), ed('dd', it, k, { ph: '\u2014' })])),
    ed('p', it, 'desc', { class: 'm-desc', multi: true, ph: 'Tell the story\u2026' }),
    h('div', {}, linkCtl(it, 'link', 'linkLabel', { onChange: () => openProject(id) })),
    h('div', { class: 'm-nav' }, h('button', { type: 'button', html: icon('left') + 'Prev', onclick: () => step(-1) }), h('button', { type: 'button', html: 'Next' + icon('right'), onclick: () => step(1) })));
  modal.textContent = ''; modal.append(h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': it.title }, media, side));
  modal.classList.add('on'); modal._step = step;
  flyTo({ x: it.x, y: it.y, z: Math.max(cam.z, .8) }, 600);
}
function closeModal(skip) { const id = openId; openId = null; modal.classList.remove('on'); modal.textContent = ''; if (id && !skip) refreshItem(id); }
