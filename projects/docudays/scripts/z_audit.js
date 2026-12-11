// Automated audit: contrast (>=7:1 normal, >=4.5 for >=18pt/14pt bold is AA-large; we require 7 for all except disabled), touch targets, annotations.
const lin = c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const L = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const blend = (fg, a, bg) => ({ r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) });
async function paintColor(node, paint) {
  let col = paint.color, a = (paint.opacity ?? 1);
  const bv = paint.boundVariables && paint.boundVariables.color;
  if (bv) { const v = await figma.variables.getVariableByIdAsync(bv.id); const r = v.resolveForConsumer(node); col = r.value; a = col.a ?? 1; }
  return { c: { r: col.r, g: col.g, b: col.b }, a };
}
async function bgOf(node) {
  let n = node.parent; const layers = [];
  while (n && n.type !== 'PAGE' && n.type !== 'SECTION') {
    if ('fills' in n && Array.isArray(n.fills)) for (const p of [...n.fills].reverse()) if (p.type === 'SOLID' && p.visible !== false) { layers.push(await paintColor(n, p)); }
    if (layers.some(l => l.a >= 0.99)) break;
    n = n.parent;
  }
  let bg = { r: 0, g: 0, b: 0 };
  for (const l of layers.reverse()) bg = blend(l.c, l.a, bg);
  return bg;
}
const key = typeof AUDIT_KEY !== "undefined" ? AUDIT_KEY : null;
const sections = dd.page.children.filter(s => s.type === 'SECTION' && (!key || s.name.startsWith(key + ' ')) && !s.name.startsWith('0 '));
const issues = []; let blocks = 0, texts = 0;
for (const s of sections) for (const b of s.children.filter(n => n.type === 'FRAME')) {
  blocks++;
  const scr = b.findChild(n => n.name === 'Screen'); const ann = b.findChild(n => n.name === 'VoiceOver annotation');
  if (!scr) { issues.push(`${b.name}: немає Screen`); continue; }
  if (!ann) issues.push(`${b.name}: немає анотації`);
  if (!/^US-\d\d · .+ · .+/.test(b.name)) issues.push(`${b.name}: назва не за шаблоном`);
  for (const t of scr.findAll(n => n.type === 'TEXT' && n.visible)) {
    if (!t.characters.trim() || t.characters.codePointAt(0) >= 0x100000) continue;
    let anc = t, hidden = false, disabled = false;
    while (anc && anc !== scr) { if (anc.visible === false) hidden = true; if (/Disabled|Status Bar|Home Indicator|Keyboard|Lock Screen/.test(anc.name)) disabled = true; anc = anc.parent; }
    if (hidden || disabled) continue;
    const f = (Array.isArray(t.fills) ? t.fills : []).find(p => p.type === 'SOLID' && p.visible !== false);
    if (!f) continue; texts++;
    const bg = await bgOf(t); const fc = await paintColor(t, f); const fg = blend(fc.c, fc.a * (t.opacity ?? 1), bg);
    const l1 = L(fg), l2 = L(bg); const cr = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (cr < 7) issues.push(`${b.name}: контраст ${cr.toFixed(1)} «${t.characters.slice(0, 30)}» (${typeof t.fontSize === 'number' ? t.fontSize : '?'}pt)`);
  }
  for (const n of scr.findAll(n => /^Button · |^Row · /.test(n.name))) if (n.height < 44) issues.push(`${b.name}: ціль ${Math.round(n.height)}pt «${n.name}»`);
  const vis = n => { while (n && n !== scr) { if (n.visible === false) return false; n = n.parent; } return true; };
  for (const t of scr.findAll(n => n.type === 'TEXT' && n.textTruncation === 'ENDING' && vis(n))) issues.push(`${b.name}: обрізання тексту «${t.characters.slice(0, 25)}»`);
}
return { blocks, texts, issues: [...new Set(issues)] };
