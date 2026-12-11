// ===== Docudays design lib (prepend to every script) =====
const dd = {};
dd.PAGE = 'Docudays';
dd.FILE = 'iOS';
dd.COL = 'VariableCollectionId:507:29161';
dd.MODE_IC_DARK = '3081:1';
dd.V = {
  bg: 'VariableID:508:77440', bg2: 'VariableID:508:77460', bg3: 'VariableID:508:77458',
  label: 'VariableID:507:29167', label2: 'VariableID:507:29162',
  blue: 'VariableID:507:29166', red: 'VariableID:509:77471', green: 'VariableID:509:77474',
  orange: 'VariableID:509:77472', yellow: 'VariableID:509:77473',
  black: 'VariableID:509:77483', white: 'VariableID:509:77484', gray: 'VariableID:509:77485',
  sep: 'VariableID:508:77442', fill: 'VariableID:508:77441',
};
// SF Symbols glyphs (SF Pro font)
dd.G = {
  search: '\u{1002AB}', mic: '\u{1002B0}', check: '\u{100185}', checkCircle: '\u{100062}',
  xCircle: '\u{100061}', warn: '\u{1001FF}', info: '\u{100174}', chevron: '\u{10018A}',
  back: '\u{100189}', close: '\u{10017E}', trash: '\u{100211}', play: '\u{100284}',
  pause: '\u{100286}', next: '\u{10028C}', prev: '\u{10028A}', resync: '\u{1002AF}',
  headphones: '\u{100EAD}', airpods: '\u{100E92}', wifi: '\u{100647}', moon: '\u{1001BA}',
  bellSlash: '\u{1002DE}', lock: '\u{1003A1}', gear: '\u{1008CC}', masks: '\u{100EA8}',
  download: '\u{100901}', folder: '\u{100215}', camera: '\u{10031F}',
  star: '\u{1002C3}', speaker: '\u{100952}', share: '\u{100202}', globe: '\u{100906}',
  book: '\u{10025A}', seal: '\u{1001FB}',
};
dd.C = { // kit component sets
  nav: '1:54472', tab: '3:70967', status: '1:62954', btn: '40:58696', row: '550:50430',
  search: '2:56392', progress: '9:55875', spinner: '544:192373', alert: '63:57121',
  header: '517:38042', toggle: '29:56814', home: '106:60033', lock: '557:20840',
  keyboard: '118:55120', sheet: '0:5085',
};
// Section grid: each team owns one section, placed side by side.
dd.SECTIONS = {
  '0': { name: '0 · Основа', x: 0 },
  A: { name: 'A · Привітання, Завантажені, Налаштування', x: 4000 },
  B: { name: 'B · Каталог, Пошук, Добірка', x: 8000 },
  C: { name: 'C · Профіль фільму, Завантаження, Оновлення', x: 12000 },
  D: { name: 'D · Підготовка до сеансу, Готовність, Синхронізація', x: 16000 },
  E: { name: 'E · Перегляд, Добірка, Сеанс завершено', x: 20000 },
  F: { name: 'F · Dynamic Type 200%', x: 24000 },
  S: { name: 'Сценарії', x: 0, y: 6000 },
};
dd.BLOCK_W = 375 + 24 + 340; dd.STEP_X = 860; dd.STEP_Y = 1250; dd.COLS = 4; dd.PAD = 120;

dd._fontsLoaded = false;
dd.init = async () => {
  // Guard: only run in the iOS kit file that holds the Docudays page (kit ids and variables are file-specific)
  // (приймаємо й копії на кшталт «iOS Docudays»: ідентифікатори кіту в них ті самі)
  if (!figma.root.name.startsWith(dd.FILE)) throw new Error(`Відкритий файл «${figma.root.name}», а потрібен «${dd.FILE}…». Відкрий його у Figma і перезапусти плагін.`);
  let page = figma.root.children.find(p => p.name === dd.PAGE);
  if (!page) throw new Error(`У файлі «${dd.FILE}» немає сторінки «${dd.PAGE}».`);
  await page.loadAsync();
  if (figma.currentPage !== page) await figma.setCurrentPageAsync(page);
  dd.page = page;
  if (!dd._fontsLoaded) {
    for (const s of ['Regular', 'Semibold', 'Bold', 'Medium']) await figma.loadFontAsync({ family: 'SF Pro', style: s });
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' }).catch(() => {});
    dd._fontsLoaded = true;
  }
  dd.col = await figma.variables.getVariableCollectionByIdAsync(dd.COL);
  dd.styles = Object.fromEntries((await figma.getLocalTextStylesAsync()).map(s => [s.name, s]));
  dd.vars = {};
  for (const [k, id] of Object.entries(dd.V)) dd.vars[k] = await figma.variables.getVariableByIdAsync(id);
  return page;
};

// ---- paint helpers ----
dd.icValue = (varKey) => {
  let v = dd.vars[varKey].valuesByMode[dd.MODE_IC_DARK];
  if (v && v.type === 'VARIABLE_ALIAS') { const k = Object.keys(dd.V).find(k => dd.V[k] === v.id); v = k ? dd.vars[k].valuesByMode[dd.MODE_IC_DARK] : { r: 1, g: 1, b: 1, a: 1 }; }
  return v;
};
// base colour = IC Dark value, so it renders right even where the binding doesn't (inside kit instances)
dd.paint = (varKey) => { const v = dd.icValue(varKey); return [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: v.r, g: v.g, b: v.b }, opacity: v.a ?? 1 }, 'color', dd.vars[varKey])]; };
dd.fillVar = (node, varKey) => { node.fills = dd.paint(varKey); };
dd.strokeVar = (node, varKey, w = 1) => { node.strokes = dd.paint(varKey); node.strokeWeight = w; };
dd.raw = (hex) => h.solid(hex);

// ---- sections & blocks ----
dd.section = (key) => {
  const meta = dd.SECTIONS[key];
  let s = dd.page.children.find(n => n.type === 'SECTION' && n.name === meta.name);
  if (!s) {
    s = figma.createSection(); s.name = meta.name; dd.page.appendChild(s);
    s.x = meta.x; s.y = meta.y || 0; s.resizeWithoutConstraints(dd.COLS * dd.STEP_X + dd.PAD, 800);
  }
  return s;
};
dd.fitSection = (s) => {
  let maxB = 0;
  for (const c of s.children) maxB = Math.max(maxB, c.y + c.height);
  s.resizeWithoutConstraints(dd.COLS * dd.STEP_X + dd.PAD, Math.max(800, maxB + dd.PAD));
};
// Find or create block slot. If a block with the same name exists it is replaced in place.
dd.block = (sectionKey, name) => {
  const s = dd.section(sectionKey);
  const old = s.children.find(n => n.name === name);
  let x, y;
  if (old) { x = old.x; y = old.y; old.remove(); }
  else {
    const idx = s.children.filter(n => n.type === 'FRAME').length;
    x = dd.PAD + (idx % dd.COLS) * dd.STEP_X; y = dd.PAD + Math.floor(idx / dd.COLS) * dd.STEP_Y;
  }
  const b = figma.createFrame(); b.name = name; s.appendChild(b);
  b.x = x; b.y = y; b.fills = []; b.clipsContent = false; b.resize(dd.BLOCK_W, 667);
  return b;
};

// ---- text ----
dd.text = (parent, chars, style = 'Body/Regular', color = 'label', opts = {}) => {
  const t = figma.createText();
  parent.appendChild(t);
  t.fontName = { family: 'SF Pro', style: 'Regular' };
  t.characters = String(chars);
  const st = dd.styles[style]; if (st) t.textStyleId = st.id;
  if (color) dd.fillVar(t, color);
  if (opts.align) t.textAlignHorizontal = opts.align;
  if (parent.layoutMode && parent.layoutMode !== 'NONE' && opts.wrap !== false) {
    t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT';
  }
  if (opts.name) t.name = opts.name;
  return t;
};
dd.icon = (parent, glyph, size = 22, color = 'label') => {
  const t = figma.createText(); parent.appendChild(t);
  t.fontName = { family: 'SF Pro', style: 'Regular' }; t.characters = glyph; t.fontSize = size;
  dd.fillVar(t, color); t.name = 'icon (decorative, hidden from VO)';
  return t;
};

// DDRow із фото: фото і текст — по верхньому краю, шеврон — по центру картки (обгортка на всю висоту рядка)
dd.rowChevron = (r, chev, hasThumb) => {
  if (!hasThumb) return chev;
  r.counterAxisAlignItems = 'MIN';
  const w = figma.createFrame(); r.appendChild(w); w.name = 'Chevron (centred)'; w.fills = [];
  w.layoutMode = 'HORIZONTAL'; w.primaryAxisSizingMode = 'AUTO'; w.primaryAxisAlignItems = 'CENTER'; w.counterAxisAlignItems = 'CENTER';
  w.layoutSizingVertical = 'FILL'; w.appendChild(chev);
  return w;
};

// ---- instances ----
dd.variant = async (setId, match) => {
  const set = await figma.getNodeByIdAsync(setId);
  if (set.type !== 'COMPONENT_SET') return set;
  const want = Object.entries(match);
  const v = set.children.find(c => want.every(([k, val]) => c.name.split(', ').includes(`${k}=${val}`)));
  if (!v) throw new Error('variant not found ' + JSON.stringify(match) + ' in ' + set.name);
  return v;
};
dd.inst = async (parent, setId, match = {}, props = {}) => {
  const comp = await dd.variant(setId, match);
  const i = comp.createInstance(); parent.appendChild(i);
  dd.setProps(i, props);
  return i;
};
dd.setProps = (inst, props) => {
  const keys = Object.keys(inst.componentProperties);
  const out = {};
  for (const [k, v] of Object.entries(props)) {
    const full = keys.find(x => x.split('#')[0] === k);
    if (full) out[full] = v;
  }
  if (Object.keys(out).length) inst.setProperties(out);
};

// ---- screen ----
// opts: {name, nav:{title, style:'Large'|'Default', back:'Label'|null, trailing:'Text'|null}, tab:1|2|3|null, scroll:true}
dd.screen = async (sectionKey, opts) => {
  const block = dd.block(sectionKey, opts.name);
  const scr = figma.createFrame(); block.appendChild(scr);
  scr.name = 'Screen'; scr.layoutMode = 'VERTICAL'; scr.resize(375, 667);
  scr.primaryAxisSizingMode = 'FIXED'; scr.counterAxisSizingMode = 'FIXED';
  scr.itemSpacing = 0; scr.clipsContent = true; scr.cornerRadius = 0;
  scr.setExplicitVariableModeForCollection(dd.col, dd.MODE_IC_DARK);
  dd.fillVar(scr, 'bg');
  let nav = null;
  if (opts.nav) {
    nav = await dd.inst(scr, dd.C.nav, { Style: opts.nav.style || 'Default' }, {
      Title: opts.nav.title || '', 'Show Search': false, 'Show Prompt': false,
      'Show Leading': !!opts.nav.back, 'Show Trailing': !!opts.nav.trailing, 'Show Background': false,
    });
    nav.layoutSizingHorizontal = 'FILL';
    if (opts.nav.back) {
      const lead = nav.findOne(n => n.type === 'INSTANCE' && n.name === 'Leading');
      if (lead) { try { lead.setProperties(Object.fromEntries(Object.keys(lead.componentProperties).filter(k => k.startsWith('Config')).map(k => [k, 'Back']))); } catch (e) {} }
      const lbl = nav.findAll(n => n.type === 'TEXT' && n.name === 'Label');
      for (const t of lbl) { if (t.parent && /Back/i.test(t.parent.name + (t.parent.parent ? t.parent.parent.name : ''))) t.characters = opts.nav.back; }
      if (lbl[0]) lbl[0].characters = opts.nav.back;
    }
    if (opts.nav.trailing) {
      const tr = nav.findOne(n => n.type === 'INSTANCE' && n.name === 'Trailing');
      if (tr) { try { tr.setProperties(Object.fromEntries(Object.keys(tr.componentProperties).filter(k => k.startsWith('Config')).map(k => [k, 'Text - 1']))); } catch (e) {} }
      const t = tr && tr.findOne(n => n.type === 'TEXT'); if (t) t.characters = opts.nav.trailing;
    }
  } else {
    const st = await dd.inst(scr, dd.C.status, { Background: 'False' });
    st.layoutSizingHorizontal = 'FILL';
  }
  const content = figma.createFrame(); scr.appendChild(content);
  content.name = 'Content'; content.layoutMode = 'VERTICAL'; content.fills = [];
  content.layoutSizingHorizontal = 'FILL'; content.layoutGrow = 1; content.clipsContent = true;
  content.paddingLeft = content.paddingRight = 16; content.paddingTop = 8; content.paddingBottom = 16;
  content.itemSpacing = 16;
  let tab = null;
  if (opts.tab) {
    tab = await dd.inst(scr, dd.C.tab, { Selected: String(opts.tab) }, {
      'Tab 1 Name': 'Фільми', 'Tab 2 Name': 'Завантажені', 'Tab 3 Name': 'Налаштування',
      'Tab 1 Symbol': dd.G.masks, 'Tab 2 Symbol': dd.G.download, 'Tab 3 Symbol': dd.G.gear,
      'Show Tab 4': false, 'Show Tab 5': false,
    });
    tab.layoutSizingHorizontal = 'FILL';
    // AAA: unselected tabs use Labels/Secondary (8.6:1) instead of kit gray (5.2:1)
    for (const n of [1, 2, 3]) if (n !== opts.tab) {
      const f = tab.findOne(x => x.name === 'Tab ' + n);
      if (f) for (const t of f.findAll(x => x.type === 'TEXT')) dd.fillVar(t, 'label2');
    }
  } else {
    const hi = await dd.inst(scr, dd.C.home, { Device: 'iPhone', Orientation: 'Portrait' });
    hi.layoutSizingHorizontal = 'FILL';
  }
  return { block, screen: scr, content, nav, tab };
};

// ---- building blocks (all inside content) ----
dd.stack = (parent, { dir = 'V', gap = 8, pad = 0, name = 'Stack', fill = null, radius = 0, stroke = null } = {}) => {
  const f = figma.createFrame(); parent.appendChild(f); f.name = name;
  f.layoutMode = dir === 'H' ? 'HORIZONTAL' : 'VERTICAL'; f.itemSpacing = gap;
  const p = Array.isArray(pad) ? pad : [pad, pad];
  f.paddingTop = f.paddingBottom = p[0]; f.paddingLeft = f.paddingRight = p[1];
  f.fills = fill ? dd.paint(fill) : []; f.cornerRadius = radius;
  if (stroke) dd.strokeVar(f, stroke, 1);
  if (parent.layoutMode && parent.layoutMode !== 'NONE') { f.layoutSizingHorizontal = 'FILL'; }
  f.layoutSizingVertical = 'HUG';
  if (dir === 'H') f.counterAxisAlignItems = 'CENTER';
  return f;
};
dd.title = (parent, chars) => dd.text(parent, chars, 'Title1/Emphasized', 'label', { name: 'Heading' });
dd.h2 = (parent, chars) => dd.text(parent, chars, 'Title3/Emphasized', 'label', { name: 'Heading' });
dd.body = (parent, chars, color = 'label') => dd.text(parent, chars, 'Body/Regular', color);
dd.note = (parent, chars) => dd.text(parent, chars, 'Subheadline/Regular', 'label2');

// kind: primary (Filled, black label 7.4:1) | secondary (Plain, blue on black 7.4:1) | destructive (Plain red) | disabled
dd.button = async (parent, label, kind = 'primary') => {
  const style = kind === 'primary' || kind === 'disabled' ? 'Filled' : 'Plain';
  const b = await dd.inst(parent, dd.C.btn, { Size: 'Large', Style: style, State: kind === 'disabled' ? 'Disabled' : 'Enabled', 'On material': 'False', 'Label Type': 'Text' }, { Label: label });
  b.name = 'Button · ' + label;
  if (parent.layoutMode && parent.layoutMode !== 'NONE') b.layoutSizingHorizontal = 'FILL';
  const t = b.findOne(n => n.type === 'TEXT');
  if (t) {
    t.textAutoResize = 'HEIGHT'; t.layoutSizingHorizontal = 'FILL'; t.textAlignHorizontal = 'CENTER';
    if (kind === 'primary') dd.fillVar(t, 'black');
    if (kind === 'destructive') dd.fillVar(t, 'red');
    if (kind === 'disabled') dd.fillVar(t, 'label');
  }
  b.minHeight = 50;
  return b;
};
// Native list row. Title + subtitle (+ details). One focus element.
dd.row = async (parent, { title, subtitle = null, details = null, chevron = true, tall = true, name = null }) => {
  const r = await dd.inst(parent, dd.C.row, { Height: tall ? 'Tall' : 'Regular' }, {
    Title: title, Subtitle: subtitle || '', 'Show Subtitle': !!subtitle, Details: details || '', 'Show Details': !!details,
    'Show Image': false, 'Show Edit Button': false, 'Show Grabber': false,
  });
  r.name = name || ('Row · ' + title);
  if (parent.layoutMode && parent.layoutMode !== 'NONE') r.layoutSizingHorizontal = 'FILL';
  const tr = r.findOne(n => n.type === 'INSTANCE' && n.name === 'Contents - Trailing');
  if (tr) dd.setProps(tr, { 'Show Drill-in': chevron, 'Show Detail': false, 'Show Info': false, 'Show Symbol': false, 'Show Checkmark': false });
  // no truncation, wrap long text (Dynamic Type)
  for (const t of r.findAll(n => n.type === 'TEXT')) { try { t.textTruncation = 'DISABLED'; } catch (e) {} }
  for (const t of r.findAll(n => n.type === 'TEXT' && n.name === 'Subtitle')) dd.fillVar(t, 'label2');
  return r;
};
// full-bleed list: rows touch screen edges like native plain list
dd.list = (content, name = 'List') => {
  const l = dd.stack(content, { gap: 0, name });
  l.layoutSizingHorizontal = 'FILL';
  return l;
};
dd.sep = (parent) => { const r = figma.createRectangle(); parent.appendChild(r); r.resize(10, 1); r.layoutSizingHorizontal = 'FILL'; dd.fillVar(r, 'sep'); r.name = 'separator'; return r; };
// Persistent message (no toast). kind: problem | info | success
dd.banner = async (parent, { title, text = null, action = null, kind = 'problem' }) => {
  const color = kind === 'problem' ? 'orange' : kind === 'success' ? 'green' : 'blue';
  const glyph = kind === 'problem' ? dd.G.warn : kind === 'success' ? dd.G.checkCircle : dd.G.info;
  const box = dd.stack(parent, { gap: 12, pad: 16, name: 'Banner · ' + kind, fill: 'bg2', radius: 12, stroke: color });
  const head = dd.stack(box, { dir: 'H', gap: 10, name: 'Head' });
  dd.icon(head, glyph, 20, color);
  dd.text(head, title, 'Headline/Regular', 'label');
  if (text) dd.text(box, text, 'Body/Regular', 'label');
  if (action) await dd.button(box, action, 'primary');
  return box;
};
// Checklist item: state in TEXT (value), icon only decorative. ok: true | false | null(neutral/tip)
dd.check = (parent, { glyph, title, value, ok = null }) => {
  const r = dd.stack(parent, { dir: 'H', gap: 12, pad: [12, 0], name: 'Check · ' + title });
  r.counterAxisAlignItems = 'MIN'; r.minHeight = 44;
  dd.icon(r, glyph, 22, ok === true ? 'green' : ok === false ? 'orange' : 'label2');
  const col = dd.stack(r, { gap: 2, name: 'Text' }); col.layoutGrow = 1;
  dd.text(col, title, 'Headline/Regular', 'label');
  dd.text(col, value, 'Body/Regular', ok === false ? 'orange' : 'label2');
  return r;
};
dd.progress = async (parent, pct) => {
  const v = Math.round(pct / 10) * 10;
  const p = await dd.inst(parent, dd.C.progress, { Value: v + '%' });
  if (parent.layoutMode && parent.layoutMode !== 'NONE') p.layoutSizingHorizontal = 'FILL';
  return p;
};
dd.searchField = async (parent, { text = null, state = 'Placeholder' } = {}) => {
  const s = await dd.inst(parent, dd.C.search, { State: state }, { 'Search Text': text || 'Пошук фільму за назвою', 'Show text': true });
  if (parent.layoutMode && parent.layoutMode !== 'NONE') s.layoutSizingHorizontal = 'FILL';
  return s;
};
// Modal alert overlay on top of the whole screen (e.g. confirmation)
dd.alert = async (screenObj, { title, text, primary, secondary = null }) => {
  const scr = screenObj.screen;
  const ov = figma.createFrame(); scr.appendChild(ov); ov.layoutPositioning = 'ABSOLUTE';
  ov.resize(375, 667); ov.x = 0; ov.y = 0; ov.name = 'Alert overlay'; ov.fills = [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 0.6 }];
  const a = await dd.inst(ov, dd.C.alert, { Buttons: secondary ? '2 (Side by Side)' : '1' }, {
    Title: title, Description: text || '', 'Show description': !!text, 'Show text field': false,
    'Primary Action': primary, 'Secondary Action': secondary || '',
  });
  a.x = (375 - a.width) / 2; a.y = (667 - a.height) / 2;
  return a;
};

// ---- annotation card + focus badges ----
// spec: {us, title, state, focus:[{node, name, vo, trait?}], announce:[str], signals:[str], actions:[str], notes:[str]}
dd.annotate = async (S, spec) => {
  const block = S.block; const scr = S.screen;
  const ink = h.hex('#111111'), mute = h.hex('#555555'), mag = h.hex('#C2006B');
  const card = figma.createFrame(); block.appendChild(card);
  card.name = 'VoiceOver annotation'; card.layoutMode = 'VERTICAL'; card.resize(340, 100);
  card.primaryAxisSizingMode = 'AUTO'; card.counterAxisSizingMode = 'FIXED';
  card.itemSpacing = 10; card.paddingTop = card.paddingBottom = card.paddingLeft = card.paddingRight = 16;
  card.cornerRadius = 12; card.fills = [{ type: 'SOLID', color: h.hex('#FFFFFF') }];
  card.strokes = [{ type: 'SOLID', color: h.hex('#D9D9DE') }];
  card.x = 375 + 24; card.y = 0;
  const T = (txt, size = 12, style = 'Regular', color = ink, parent = card) => {
    const t = figma.createText(); parent.appendChild(t); t.fontName = { family: 'SF Pro', style };
    t.characters = txt; t.fontSize = size; t.fills = [{ type: 'SOLID', color }];
    t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; return t;
  };
  T(spec.us + ' · ' + spec.title, 15, 'Bold');
  T('Стан: ' + spec.state, 13, 'Semibold', mag);
  const sec = (label) => T(label.toUpperCase(), 10, 'Semibold', mute);
  if (spec.focus && spec.focus.length) {
    sec('Порядок фокусу · що каже VoiceOver');
    spec.focus.forEach((f, i) => {
      const row = figma.createFrame(); card.appendChild(row); row.layoutMode = 'HORIZONTAL'; row.itemSpacing = 8;
      row.fills = []; row.layoutSizingHorizontal = 'FILL'; row.layoutSizingVertical = 'HUG';
      const badge = figma.createFrame(); row.appendChild(badge); badge.resize(20, 20); badge.cornerRadius = 10;
      badge.fills = [{ type: 'SOLID', color: mag }]; badge.layoutMode = 'HORIZONTAL';
      badge.primaryAxisAlignItems = 'CENTER'; badge.counterAxisAlignItems = 'CENTER';
      badge.primaryAxisSizingMode = 'FIXED'; badge.counterAxisSizingMode = 'FIXED';
      const bn = figma.createText(); badge.appendChild(bn); bn.fontName = { family: 'SF Pro', style: 'Bold' }; bn.fontSize = 11; bn.characters = String(i + 1); bn.fills = [{ type: 'SOLID', color: h.hex('#FFFFFF') }];
      const col = figma.createFrame(); row.appendChild(col); col.layoutMode = 'VERTICAL'; col.itemSpacing = 1; col.fills = [];
      col.layoutGrow = 1; col.layoutSizingVertical = 'HUG';
      T((f.name || '') + (f.trait ? '  [' + f.trait + ']' : ''), 11, 'Semibold', mute, col);
      T('«' + f.vo + '»', 12, 'Regular', ink, col);
    });
  }
  const list = (label, arr) => { if (arr && arr.length) { sec(label); for (const a of arr) T('• ' + a, 12); } };
  list('Оголошення (announcement)', spec.announce);
  list('Сигнали · звук + вібрація', spec.signals);
  list('Custom actions (ротор «Дії»)', spec.actions);
  list('Примітки / TBD', spec.notes);
  // badges on the screen
  const overlay = figma.createFrame(); block.appendChild(overlay); overlay.name = 'Focus badges'; overlay.fills = [];
  overlay.resize(375, 667); overlay.x = 0; overlay.y = 0; overlay.clipsContent = false;
  const base = scr.absoluteTransform;
  (spec.focus || []).forEach((f, i) => {
    if (!f.node) return;
    const t = f.node.absoluteTransform;
    const x = t[0][2] - base[0][2], y = t[1][2] - base[1][2];
    const ring = figma.createRectangle(); overlay.appendChild(ring); ring.name = 'focus ' + (i + 1);
    ring.resize(Math.max(8, Math.min(f.node.width, 375 - x)), Math.max(8, f.node.height)); ring.x = x; ring.y = y;
    ring.fills = []; ring.strokes = [{ type: 'SOLID', color: mag }]; ring.strokeWeight = 1.5; ring.dashPattern = [4, 3]; ring.cornerRadius = 6;
    const b = figma.createFrame(); overlay.appendChild(b); b.resize(20, 20); b.cornerRadius = 10; b.fills = [{ type: 'SOLID', color: mag }];
    b.x = Math.min(375 - 10, x + ring.width - 12); b.y = y - 8; b.name = 'badge ' + (i + 1);
    b.layoutMode = 'HORIZONTAL'; b.primaryAxisAlignItems = 'CENTER'; b.counterAxisAlignItems = 'CENTER';
    b.primaryAxisSizingMode = 'FIXED'; b.counterAxisSizingMode = 'FIXED';
    const n = figma.createText(); b.appendChild(n); n.fontName = { family: 'SF Pro', style: 'Bold' }; n.fontSize = 11; n.characters = String(i + 1); n.fills = [{ type: 'SOLID', color: h.hex('#FFFFFF') }];
  });
  block.resize(dd.BLOCK_W, Math.max(667, card.height));
  dd.fitSection(block.parent);
  return card;
};


// ---- poster placeholder: image filled later by a separate pass (name = 'Постер · <film title>') ----
dd.poster = (parent, title, w = 343, ratio = 9 / 16) => {
  const r = figma.createRectangle(); parent.appendChild(r);
  r.resize(w, Math.round(w * ratio)); r.cornerRadius = w > 120 ? 12 : 6;
  r.fills = [{ type: 'SOLID', color: h.hex('#3A3A3C') }]; r.name = 'Постер · ' + title;
  return r;
};
// ---- flow arrow between two nodes (absolute coords on the page). label = user action ----
// opts: {label, side:'h'|'v', color:'#C2006B', parent}
dd.arrow = (from, to, opts = {}) => {
  const parent = opts.parent || from.parent;
  const col = h.hex(opts.color || '#C2006B');
  const A = from.absoluteBoundingBox, B = to.absoluteBoundingBox, P = parent.absoluteTransform;
  const ox = P[0][2], oy = P[1][2];
  let x1, y1, x2, y2;
  const side = opts.side || ((B.x >= A.x + A.width || B.x + B.width <= A.x) ? 'h' : 'v');
  if (side === 'h') { const back = B.x < A.x; x1 = back ? A.x : A.x + A.width; y1 = A.y + A.height / 2; x2 = back ? B.x + B.width : B.x; y2 = B.y + B.height / 2; }
  else { const up = B.y < A.y; x1 = A.x + A.width / 2; y1 = up ? A.y : A.y + A.height; x2 = B.x + B.width / 2; y2 = up ? B.y + B.height : B.y; }
  x1 -= ox; x2 -= ox; y1 -= oy; y2 -= oy;
  const v = figma.createVector(); parent.appendChild(v); v.name = 'Arrow' + (opts.label ? ' · ' + opts.label : '');
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const pts = side === 'h' ? [[x1, y1], [mx, y1], [mx, y2], [x2, y2]] : [[x1, y1], [x1, my], [x2, my], [x2, y2]];
  const minx = Math.min(...pts.map(p => p[0])), miny = Math.min(...pts.map(p => p[1]));
  v.vectorPaths = [{ windingRule: 'NONE', data: pts.map((p, i) => (i ? 'L ' : 'M ') + (p[0] - minx) + ' ' + (p[1] - miny)).join(' ') }];
  v.x = minx; v.y = miny;
  v.strokes = [{ type: 'SOLID', color: col }]; v.strokeWeight = 3; v.strokeJoin = 'ROUND';
  v.vectorNetwork = v.vectorNetwork; // normalise
  const vn = JSON.parse(JSON.stringify(v.vectorNetwork));
  vn.vertices[vn.vertices.length - 1].strokeCap = 'ARROW_LINES';
  v.vectorNetwork = vn;
  if (opts.label) {
    const t = figma.createText(); parent.appendChild(t);
    t.fontName = { family: 'SF Pro', style: 'Semibold' }; t.fontSize = 14; t.characters = opts.label;
    t.fills = [{ type: 'SOLID', color: col }]; t.resize(Math.min(200, Math.max(60, Math.abs(x2 - x1) - 16)), 20); t.textAutoResize = 'HEIGHT';
    t.textAlignHorizontal = 'CENTER'; t.name = 'Arrow label';
    if (side === 'h') { t.x = mx - t.width / 2; t.y = Math.min(y1, y2) - t.height - 8; }
    else { t.x = Math.max(x1, x2) + 12; t.y = my - t.height / 2; }
  }
  return v;
};

// ---- mock data ----
// mirrors app/Docudays.swiftpm/Core/Models.swift (Mock)
dd.films = [
{
"t": "2000 метрів до Андріївки",
"type": "Повний метр",
"min": 106,
"mb": 53,
"dir": "Мстислав Чернов",
"country": "Україна, США",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
"summary": "Новий фільм Мстислава Чернова, автора «20 днів у Маріуполі», про штурмову групу, що пробивається до окупованого села."
},
{
"t": "Блаженні",
"type": "Повний метр",
"min": 95,
"mb": 47,
"dir": "Андрій Лисецький",
"country": "Україна, Німеччина, Латвія",
"year": 2026,
"lang": "українська, російська",
"ver": "субтитри українською",
"ad": "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк",
"summary": "Українські митці у війні шукають відповідь, що може зробити митець, коли світ палає."
},
{
"t": "Буча. Яблунська",
"type": "Повний метр",
"min": 65,
"mb": 32,
"dir": "Дмитро Джулай",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно»",
"summary": "Радіо Свобода поминутно відтворює три березневі дні 2022 року на вулиці Яблунській у Бучі."
},
{
"t": "Бій",
"type": "Короткий метр",
"min": 11,
"mb": 5,
"dir": "Ольга Самолевська",
"country": "Україна",
"year": 2025,
"lang": "без діалогу",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко",
"summary": "Експериментальна відеопоезія без слів про витривалість і внутрішню силу."
},
{
"t": "В очікуванні",
"type": "Короткий метр",
"min": 11,
"mb": 5,
"dir": "Галина Лаврінець",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
"summary": "Під час обміну полоненими родичі чекають біля лікарні, хто ж повернувся."
},
{
"t": "В повітрі",
"type": "Повний метр",
"min": 93,
"mb": 46,
"dir": "Оксана Коклонська",
"country": "Чехія, Україна, Литва",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк",
"summary": "Мрії 9-річного циркового акробата перериває повномасштабне вторгнення."
},
{
"t": "Голос мами",
"type": "Повний метр",
"min": 86,
"mb": 43,
"dir": "Ганна Яровенко",
"country": "Україна, Польща, Канада",
"year": 2025,
"lang": "українська, польська",
"ver": "субтитри українською",
"ad": "Звукоопис: команда «Чути кіно»",
"summary": "Жінка з дітьми рятується в Польщі, а її батько лишається в окупованому селі під Києвом."
},
{
"t": "З любов’ю з фронту",
"type": "Повний метр",
"min": 98,
"mb": 49,
"dir": "Аліса Коваленко",
"country": "Чехія, Україна, Польща",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко",
"summary": "Листи матері до сина, який колись виросте, переплетені з щоденником фронтового життя."
},
{
"t": "Закарбовано в пам'яті",
"type": "Повний метр",
"min": 94,
"mb": 47,
"dir": "Христина Пащин",
"country": "Катар, Україна, Великобританія",
"year": 2026,
"lang": "кримськотатарська, українська, англійська",
"ver": "субтитри українською",
"ad": "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
"summary": "Кримськотатарська родина ризикує всім заради батьківщини і рідних, які мусили виїхати."
},
{
"t": "Коли вода кричить",
"type": "Повний метр",
"min": 62,
"mb": 31,
"dir": "Олеся Біда",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк",
"summary": "Розслідування про те, як окупанти зірвали евакуацію після підриву Каховської греблі."
},
{
"t": "Королеви радості",
"type": "Повний метр",
"min": 90,
"mb": 45,
"dir": "Ольга Гібелінда",
"country": "Чехія, Франція, Україна",
"year": 2025,
"lang": "українська, російська",
"ver": "субтитри українською",
"ad": "Звукоопис: команда «Чути кіно»",
"summary": "Три квір-персони говорять про силу, надію і права ЛГБТК+ людей під час війни."
},
{
"t": "Мілітантропос",
"type": "Повний метр",
"min": 111,
"mb": 55,
"dir": "Семен Мозговий",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко",
"summary": "Про те, як змінюється людина, коли входить у стан війни."
},
{
"t": "Нескорені: Голоси ветеранів та їхніх партнерок",
"type": "Короткий метр",
"min": 31,
"mb": 15,
"dir": "Максим Чужа",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
"summary": "Понад двадцять ветеранів і їхніх партнерок розповідають свої історії окремо, а потім зустрічаються разом."
},
{
"t": "Паром Пливе",
"type": "Короткий метр",
"min": 18,
"mb": 9,
"dir": "Жора Папоян",
"country": "Україна",
"year": 2026,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк",
"summary": "Учитель музики із Заліщиків грає на похоронах військових і готує дітей до весняного концерту."
},
{
"t": "По батькові",
"type": "Короткий метр",
"min": 22,
"mb": 11,
"dir": "Марія Пономарьова",
"country": "Україна, Нідерланди",
"year": 2026,
"lang": "українська, англійська",
"ver": "субтитри українською",
"ad": "Звукоопис: команда «Чути кіно»",
"summary": "Режисерка шукає частину свого імені, яка без її відома зникла з закордонних документів."
},
{
"t": "Розстріляний: історія чоловіка, який проривався додому",
"type": "Короткий метр",
"min": 40,
"mb": 20,
"dir": "Тарас Федоренко",
"country": "Україна",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко",
"summary": "Чоловік у 2022 році намагається виїхати з Київщини Житомирською трасою під обстрілами."
},
{
"t": "Сліди",
"type": "Повний метр",
"min": 82,
"mb": 41,
"dir": "Марися Нікітюк",
"country": "Україна, Польща",
"year": 2026,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно», голос Ірина Лук'яненко",
"summary": "Українки, які пережили сексуальне насильство і катування, говорять про пережите і ламають мовчання."
},
{
"t": "Стрічка часу",
"type": "Повний метр",
"min": 125,
"mb": 62,
"dir": "Катерина Горностай",
"country": "Україна, Нідерланди, Франція, Люксембург",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Тарас Гнатюк",
"summary": "Школа в Україні працює попри війну: учні й учителі вчаться під постійною загрозою."
},
{
"t": "Тиха Повінь",
"type": "Повний метр",
"min": 90,
"mb": 45,
"dir": "Дмитро Сухолиткий-Собчук",
"country": "Україна, Німеччина",
"year": 2025,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: команда «Чути кіно»",
"summary": "Мирне життя пацифістської релігійної громади на заході України руйнують повінь і війна."
},
{
"t": "Тиша лиманів",
"type": "Повний метр",
"min": 70,
"mb": 35,
"dir": "Володимир Бакум",
"country": "Україна",
"year": 2026,
"lang": "українська",
"ver": "оригінальна",
"ad": "Звукоопис: студія «Тифлокадр», голос Ольга Сидоренко",
"summary": "Медитативний фільм про Тузлівські лимани і людей, які бережуть природу під час війни."
}
];
dd.collections = [
{
"t": "Короткий метр, блок 2",
"films": [
"Бій",
"В очікуванні",
"Паром Пливе",
"По батькові",
"Нескорені: Голоси ветеранів та їхніх партнерок"
],
"dur": "1 год 33 хв",
"mb": 46
},
{
"t": "Докуклуб: Свідчення",
"films": [
"Буча. Яблунська",
"Коли вода кричить",
"Тиша лиманів"
],
"dur": "3 год 17 хв",
"mb": 97
}
];
dd.TOTAL = 20; // catalog size (Mock.total)
dd.fmtMin = (m) => m >= 60 ? `${Math.floor(m / 60)} год ${m % 60} хв` : `${m} хв`;
dd.film = (t) => dd.films.find(f => f.t === t);
// ===== end lib =====
